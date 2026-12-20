package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.navigation.NavController
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import space.aamsdn.forum.data.auth.SessionManager
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.AskRequest
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.GradientButton
import space.aamsdn.forum.ui.components.IonTextField
import space.aamsdn.forum.ui.components.SelectChip
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.theme.ForumMuted
import javax.inject.Inject

@HiltViewModel
class AskViewModel @Inject constructor(
    private val api: ForumApi,
    private val session: SessionManager,
    savedStateHandle: SavedStateHandle,
) : ViewModel() {

    val presetProduct: String? = savedStateHandle.get<String>("product")

    private val _products = MutableStateFlow<List<Product>>(emptyList())
    val products: StateFlow<List<Product>> = _products

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    init {
        viewModelScope.launch {
            try {
                _products.value = apiCall { api.products().products }
            } catch (_: Exception) {
                // Product picker stays empty; "General" still works.
            }
        }
    }

    fun ask(
        title: String,
        body: String,
        scope: String,
        guestName: String?,
        onDone: (String) -> Unit,
    ) {
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                val response = apiCall {
                    api.ask(
                        AskRequest(
                            title = title,
                            body = body,
                            scope = scope,
                            name = if (session.signedIn) null else guestName?.trim(),
                        ),
                    )
                }
                onDone(response.question.id)
            } catch (e: Exception) {
                _error.value = e.message ?: "Could not post the question"
            } finally {
                _busy.value = false
            }
        }
    }
}

@Composable
fun AskScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    presetProduct: String?,
    viewModel: AskViewModel = hiltViewModel(),
) {
    val products by viewModel.products.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()

    var title by rememberSaveable { mutableStateOf("") }
    var body by rememberSaveable { mutableStateOf("") }
    var guestName by rememberSaveable { mutableStateOf("") }
    var scope by rememberSaveable(presetProduct) { mutableStateOf(presetProduct ?: "general") }

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .imePadding(),
    ) {
        Row(
            Modifier.padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = { navController.popBackStack() }) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Eyebrow("ask the floor", Modifier.weight(1f))
        }

        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                "Ask a question",
                style = MaterialTheme.typography.headlineMedium,
                modifier = Modifier.padding(top = 6.dp),
            )
            Text(
                "No account needed — just add your name. Signed-in questions can accept answers and collect votes.",
                style = MaterialTheme.typography.bodySmall,
                color = ForumMuted,
            )

            if (!appViewModel.signedIn) {
                IonTextField(
                    value = guestName,
                    onValueChange = { guestName = it },
                    label = "Your name",
                    placeholder = "How should we call you?",
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            IonTextField(
                value = title,
                onValueChange = { title = it },
                label = "Title",
                placeholder = "One clear line — what do you want to know?",
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )

            IonTextField(
                value = body,
                onValueChange = { body = it },
                label = "Details",
                placeholder = "What have you tried? What happened?",
                minLines = 5,
                modifier = Modifier.fillMaxWidth(),
            )

            Text("Ask about", style = MaterialTheme.typography.titleSmall)
            Row(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                SelectChip("General", scope == "general") { scope = "general" }
                products.forEach { product ->
                    SelectChip(product.name, scope == product.slug) { scope = product.slug }
                }
            }

            if (error != null) {
                Text(
                    error!!,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.error,
                )
            }

            GradientButton(
                text = if (busy) "Posting…" else "Post question",
                busy = busy,
            ) {
                val nameOk = appViewModel.signedIn || guestName.isNotBlank()
                if (title.isNotBlank() && body.isNotBlank() && nameOk && !busy) {
                    viewModel.ask(title.trim(), body.trim(), scope, guestName) { threadId ->
                        navController.navigate(Routes.thread(threadId)) {
                            popUpTo(Routes.HOME)
                        }
                    }
                }
            }

            ForumCard {
                Text("Good questions get answers", style = MaterialTheme.typography.titleSmall)
                Text(
                    "Keep the title specific, put the details below, and pick the product when the question is about one. Markdown is supported.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                    modifier = Modifier.padding(top = 6.dp),
                )
            }

            Box(Modifier.height(20.dp))
        }
    }
}
