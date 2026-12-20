package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CallSplit
import androidx.compose.material.icons.outlined.Apps
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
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
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.EmptyState
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.ProductRow
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.components.StatusChip
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted
import javax.inject.Inject

data class HomeData(
    val products: List<Product>,
    val recent: List<Question>,
)

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val api: ForumApi,
) : ViewModel() {

    private val _state = MutableStateFlow<UiState<HomeData>>(UiState.Loading)
    val state: StateFlow<UiState<HomeData>> = _state

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                val products = apiCall { api.products().products }
                val recent = apiCall { api.questions(limit = 8).questions }
                _state.value = UiState.Ready(HomeData(products, recent))
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }
}

@Composable
fun HomeScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    viewModel: HomeViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val user by appViewModel.user.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding(),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(
            start = 16.dp, end = 16.dp, top = 14.dp, bottom = 170.dp,
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Eyebrow("forum one")
                    Text(text = "The floor.", style = MaterialTheme.typography.displaySmall)
                }
                if (user != null && appViewModel.isOwner) {
                    Text(
                        text = "console",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f))
                            .clickable { navController.navigate(Routes.CONSOLE) }
                            .padding(horizontal = 10.dp, vertical = 5.dp),
                    )
                }
            }
        }

        when (val s = state) {
            is UiState.Loading -> item { LoadingState() }
            is UiState.Failed -> item { ErrorState(s.message) { viewModel.load() } }
            is UiState.Ready -> {
                val data = s.value
                item { SnapshotCard(data.products, navController) }

                item {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(top = 6.dp),
                    ) {
                        Icon(
                            Icons.Outlined.Apps,
                            contentDescription = null,
                            tint = ForumMuted,
                            modifier = Modifier.size(15.dp),
                        )
                        Spacer(Modifier.width(7.dp))
                        Text("The catalog", style = MaterialTheme.typography.titleMedium)
                    }
                }
                items(data.products.take(6), key = { it.id }) { product ->
                    ProductRow(product) { navController.navigate(Routes.product(product.slug)) }
                }
                if (data.products.isEmpty()) {
                    item { EmptyState("The catalog is empty", "Products appear here once the owner adds them from the console.") }
                }

                if (data.recent.isNotEmpty()) {
                    item {
                        Text(
                            "Recently asked",
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.padding(top = 10.dp),
                        )
                    }
                    items(data.recent, key = { "q-${it.id}" }) { question ->
                        QuestionRow(question) { navController.navigate(Routes.thread(question.id)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun SnapshotCard(products: List<Product>, navController: NavController) {
    val openQuestions = products.sumOf { it.openQuestions }
    val asked = products.sumOf { it.threads }
    ForumCard {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(
                Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.secondary),
            )
            Eyebrow("platform snapshot", Modifier.weight(1f))
        }
        Row(
            Modifier
                .fillMaxWidth()
                .padding(top = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            listOf(
                "products" to products.size.toString(),
                "asked" to asked.toString(),
                "open" to openQuestions.toString(),
            ).forEach { (label, value) ->
                Column(
                    Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(ForumFaint.copy(alpha = 0.06f))
                        .padding(12.dp),
                ) {
                    Eyebrow(label)
                    Text(
                        value,
                        style = MaterialTheme.typography.headlineSmall,
                        modifier = Modifier.padding(top = 4.dp),
                    )
                }
            }
        }
        Text(
            "Every product lives one tap away — browse the full catalog.",
            style = MaterialTheme.typography.bodySmall,
            color = ForumMuted,
            modifier = Modifier
                .padding(top = 12.dp)
                .clickable { navController.navigate(Routes.PRODUCTS) },
        )
    }
}
