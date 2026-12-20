package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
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
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.EmptyState
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import javax.inject.Inject

@HiltViewModel
class TriageViewModel @Inject constructor(
    private val api: ForumApi,
) : ViewModel() {

    private val _state = MutableStateFlow<UiState<List<Question>>>(UiState.Loading)
    val state: StateFlow<UiState<List<Question>>> = _state

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                val questions = apiCall { api.questions(sort = "unanswered", limit = 60).questions }
                    .filter { it.status == "open" }
                _state.value = UiState.Ready(questions)
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }
}

@Composable
fun TriageScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    viewModel: TriageViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    androidx.compose.runtime.LaunchedEffect(appViewModel.canModerate) {
        if (!appViewModel.canModerate) navController.popBackStack()
    }

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding(),
    ) {
        Row(
            Modifier.padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = { navController.popBackStack() }) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Column {
                Eyebrow("console")
                Text("Question triage", style = MaterialTheme.typography.headlineSmall)
            }
        }

        when (val s = state) {
            is UiState.Loading -> LoadingState(Modifier.padding(top = 20.dp))
            is UiState.Failed -> ErrorState(s.message, Modifier.padding(16.dp)) { viewModel.load() }
            is UiState.Ready -> {
                if (s.value.isEmpty()) {
                    EmptyState(
                        "Everything answered",
                        "No open questions left — nice.",
                        Modifier.padding(16.dp),
                    )
                } else {
                    LazyColumn(
                        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 10.dp, bottom = 40.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        items(s.value, key = { it.id }) { question ->
                            QuestionRow(question) { navController.navigate(Routes.thread(question.id)) }
                        }
                    }
                }
            }
        }
    }
}
