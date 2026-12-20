package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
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
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.ProductRow
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import javax.inject.Inject

data class ConsoleData(
    val products: List<Product>,
    val unanswered: List<Question>,
    val openCount: Int,
)

@HiltViewModel
class ConsoleViewModel @Inject constructor(
    private val api: ForumApi,
    private val session: SessionManager,
) : ViewModel() {

    private val _state = MutableStateFlow<UiState<ConsoleData>>(UiState.Loading)
    val state: StateFlow<UiState<ConsoleData>> = _state

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                val products = apiCall { api.products().products }
                val unanswered = apiCall { api.questions(sort = "unanswered", limit = 30).questions }
                    .filter { it.status == "open" }
                _state.value = UiState.Ready(
                    ConsoleData(
                        products = products,
                        unanswered = unanswered,
                        openCount = products.sumOf { it.openQuestions },
                    ),
                )
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }
}

@Composable
fun ConsoleScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    viewModel: ConsoleViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    // The web console gates the same way; the API enforces it regardless.
    androidx.compose.runtime.LaunchedEffect(appViewModel.canModerate) {
        if (!appViewModel.canModerate) navController.popBackStack()
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 170.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { navController.popBackStack() }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
                Column(Modifier.weight(1f)) {
                    Eyebrow("console")
                    Text("Run the floor", style = MaterialTheme.typography.headlineSmall)
                }
                IconButton(onClick = { navController.navigate(Routes.CONSOLE_PRODUCT_NEW) }) {
                    Icon(Icons.Outlined.Add, contentDescription = "Add product")
                }
            }
        }

        when (val s = state) {
            is UiState.Loading -> item { LoadingState() }
            is UiState.Failed -> item { ErrorState(s.message) { viewModel.load() } }
            is UiState.Ready -> {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        ConsoleStat("products", s.value.products.size.toString(), Modifier.weight(1f))
                        ConsoleStat("open questions", s.value.openCount.toString(), Modifier.weight(1f))
                        ConsoleStat("unanswered", s.value.unanswered.size.toString(), Modifier.weight(1f))
                    }
                }
                item {
                    Row(
                        Modifier.fillMaxWidth().padding(top = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        FilterChip("Triage questions", false) { navController.navigate(Routes.CONSOLE_QUESTIONS) }
                        FilterChip("New product", false) { navController.navigate(Routes.CONSOLE_PRODUCT_NEW) }
                    }
                }
                item {
                    Text(
                        "Products",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.padding(top = 8.dp),
                    )
                }
                items(s.value.products, key = { it.id }) { product ->
                    ProductRow(product) { navController.navigate(Routes.editProduct(product.slug)) }
                }
                if (s.value.unanswered.isNotEmpty()) {
                    item {
                        Text(
                            "Needs an answer",
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.padding(top = 8.dp),
                        )
                    }
                    items(s.value.unanswered.take(10), key = { "u-${it.id}" }) { question ->
                        QuestionRow(question) { navController.navigate(Routes.thread(question.id)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun ConsoleStat(label: String, value: String, modifier: Modifier = Modifier) {
    Column(modifier.padding(2.dp)) {
        Eyebrow(label)
        Text(value, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(top = 4.dp))
    }
}
