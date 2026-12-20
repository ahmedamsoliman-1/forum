package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.outlined.Apps
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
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
import space.aamsdn.forum.ui.components.GradientText
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.ProductRow
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import space.aamsdn.forum.ui.theme.IonAccent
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
        contentPadding = PaddingValues(
            start = 18.dp, end = 18.dp, top = 18.dp, bottom = 190.dp,
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Eyebrow("forum one")
                    GradientText("The floor.", style = MaterialTheme.typography.displaySmall)
                }
                if (user != null && appViewModel.isOwner) {
                    Text(
                        text = "console",
                        style = MaterialTheme.typography.labelSmall,
                        color = IonAccent,
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(IonAccent.copy(alpha = 0.14f))
                            .clickable { navController.navigate(Routes.CONSOLE) }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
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

                item { SectionHeader(icon = Icons.Outlined.Apps, title = "The catalog") }
                items(data.products.take(6), key = { it.id }) { product ->
                    ProductRow(product) { navController.navigate(Routes.product(product.slug)) }
                }
                if (data.products.isNotEmpty()) {
                    item { SeeAll("Browse the full catalog") { navController.navigate(Routes.PRODUCTS) } }
                }
                if (data.products.isEmpty()) {
                    item {
                        EmptyState(
                            "The catalog is empty",
                            "Products appear here once the owner adds them from the console.",
                        )
                    }
                }

                if (data.recent.isNotEmpty()) {
                    item { SectionHeader(icon = null, title = "Recently asked") }
                    items(data.recent, key = { "q-${it.id}" }) { question ->
                        QuestionRow(question) { navController.navigate(Routes.thread(question.id)) }
                    }
                    item { SeeAll("All questions") { navController.navigate(Routes.QUESTIONS) } }
                }
            }
        }
    }
}

@Composable
private fun SectionHeader(icon: androidx.compose.ui.graphics.vector.ImageVector?, title: String) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        modifier = Modifier.padding(top = 10.dp),
    ) {
        if (icon != null) {
            Icon(
                icon,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(15.dp),
            )
        }
        Text(title, style = MaterialTheme.typography.titleLarge)
    }
}

@Composable
private fun SeeAll(label: String, onClick: () -> Unit) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        modifier = Modifier
            .padding(top = 2.dp)
            .clip(RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp, horizontal = 2.dp),
    ) {
        Text(
            label,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Icon(
            Icons.AutoMirrored.Outlined.KeyboardArrowRight,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.size(16.dp),
        )
    }
}

@Composable
private fun SnapshotCard(products: List<Product>, navController: NavController) {
    val openQuestions = products.sumOf { it.openQuestions }
    val asked = products.sumOf { it.threads }
    ForumCard(glow = true) {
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
                .padding(top = 16.dp),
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
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.White.copy(alpha = 0.05f))
                        .padding(13.dp),
                ) {
                    Eyebrow(label)
                    Text(
                        value,
                        style = MaterialTheme.typography.headlineSmall,
                        modifier = Modifier.padding(top = 5.dp),
                    )
                }
            }
        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .padding(top = 14.dp)
                .clip(RoundedCornerShape(10.dp))
                .clickable { navController.navigate(Routes.PRODUCTS) },
        ) {
            Text(
                "Every product lives one tap away.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Icon(
                Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(15.dp),
            )
        }
    }
}
