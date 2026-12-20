package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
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
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.EmptyState
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.components.SelectChip
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import javax.inject.Inject

data class QuestionsFilters(
    val sort: String = "activity",
    val status: String? = null,
)

@HiltViewModel
class QuestionsViewModel @Inject constructor(
    private val api: ForumApi,
) : ViewModel() {

    private val _filters = MutableStateFlow(QuestionsFilters())
    val filters: StateFlow<QuestionsFilters> = _filters

    private val _state = MutableStateFlow<UiState<List<Question>>>(UiState.Loading)
    val state: StateFlow<UiState<List<Question>>> = _state

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                val f = _filters.value
                val questions = apiCall {
                    api.questions(sort = f.sort, status = f.status, limit = 60).questions
                }
                _state.value = UiState.Ready(questions)
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }

    fun setSort(sort: String) {
        _filters.value = _filters.value.copy(sort = sort)
        load()
    }

    fun setStatus(status: String?) {
        _filters.value = _filters.value.copy(status = status)
        load()
    }
}

private val Sorts = linkedMapOf(
    "activity" to "Active",
    "new" to "Newest",
    "top" to "Top",
    "unanswered" to "Unanswered",
)

private val Statuses = linkedMapOf(
    null to "All",
    "open" to "Open",
    "answered" to "Answered",
    "closed" to "Closed",
)

@Composable
fun QuestionsScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    viewModel: QuestionsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val filters by viewModel.filters.collectAsStateWithLifecycle()

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .padding(horizontal = 18.dp),
    ) {
        Eyebrow("forum one")
        Text("Questions", style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(top = 2.dp))

        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Sorts.forEach { (key, label) ->
                SelectChip(label, filters.sort == key) { viewModel.setSort(key) }
            }
        }
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Statuses.forEach { (key, label) ->
                SelectChip(label, filters.status == key) { viewModel.setStatus(key) }
            }
        }

        when (val s = state) {
            is UiState.Loading -> LoadingState(Modifier.padding(top = 20.dp))
            is UiState.Failed -> ErrorState(s.message, Modifier.padding(top = 16.dp)) { viewModel.load() }
            is UiState.Ready -> {
                if (s.value.isEmpty()) {
                    EmptyState(
                        "No questions here",
                        "Nothing matches these filters yet.",
                        Modifier.padding(top = 16.dp),
                    )
                } else {
                    LazyColumn(
                        contentPadding = PaddingValues(top = 14.dp, bottom = 190.dp),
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
