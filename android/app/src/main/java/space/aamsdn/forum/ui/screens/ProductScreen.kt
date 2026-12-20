package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.style.TextOverflow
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
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.EmptyState
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.ProductInitials
import space.aamsdn.forum.ui.components.QuestionRow
import space.aamsdn.forum.ui.components.RoleBadge
import space.aamsdn.forum.ui.components.StatusChip
import space.aamsdn.forum.ui.components.TagChip
import space.aamsdn.forum.ui.components.categoryLabel
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted
import javax.inject.Inject

data class ProductPage(
    val product: Product,
    val questions: List<Question>,
)

@HiltViewModel
class ProductViewModel @Inject constructor(
    private val api: ForumApi,
    savedStateHandle: SavedStateHandle,
) : ViewModel() {

    private val slug: String = savedStateHandle.get<String>("slug").orEmpty()

    private val _state = MutableStateFlow<UiState<ProductPage>>(UiState.Loading)
    val state: StateFlow<UiState<ProductPage>> = _state

    init {
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                val page = apiCall { api.product(slug) }
                _state.value = UiState.Ready(ProductPage(page.product, page.questions))
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }
}

@Composable
fun ProductScreen(
    navController: NavController,
    slug: String,
    viewModel: ProductViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val uriHandler = LocalUriHandler.current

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
                Eyebrow("product", Modifier.weight(1f))
            }
        }

        when (val s = state) {
            is UiState.Loading -> item { LoadingState() }
            is UiState.Failed -> item { ErrorState(s.message) { viewModel.load() } }
            is UiState.Ready -> {
                val product = s.value.product
                item {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            ProductInitials(product.name)
                            Column(Modifier.weight(1f)) {
                                Text(product.name, style = MaterialTheme.typography.headlineSmall)
                                Text(
                                    product.tagline,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = ForumMuted,
                                )
                            }
                            StatusChip(product.status)
                        }
                        Row(
                            Modifier.padding(top = 12.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            TagChip(categoryLabel(product.category))
                            product.tags.take(3).forEach { TagChip(it) }
                        }
                    }
                }

                product.links().forEach { link ->
                    item {
                        ForumCard {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Icon(
                                    Icons.Outlined.OpenInNew,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.secondary,
                                    modifier = Modifier.size(16.dp),
                                )
                                Column(Modifier.weight(1f)) {
                                    Text(link.first, style = MaterialTheme.typography.titleSmall)
                                    Text(
                                        link.second,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = ForumFaint,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }
                }

                if (product.description.isNotBlank()) {
                    item {
                        ForumCard {
                            Eyebrow("about")
                            Text(
                                product.description,
                                style = MaterialTheme.typography.bodyMedium,
                                color = ForumMuted,
                                modifier = Modifier.padding(top = 8.dp),
                            )
                        }
                    }
                }

                if (product.maintainers.isNotEmpty()) {
                    item {
                        ForumCard {
                            Eyebrow("maintainers")
                            product.maintainers.forEach { email ->
                                Row(
                                    Modifier.padding(top = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Box(
                                        Modifier
                                            .size(26.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(ForumLine),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(
                                            email.firstOrNull()?.uppercase() ?: "?",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.secondary,
                                        )
                                    }
                                    Text(email, style = MaterialTheme.typography.bodySmall)
                                    RoleBadge("maintainer")
                                }
                            }
                        }
                    }
                }

                item {
                    Text(
                        "Questions about ${product.name}",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.padding(top = 8.dp),
                    )
                }
                items(s.value.questions, key = { it.id }) { question ->
                    QuestionRow(question) { navController.navigate(Routes.thread(question.id)) }
                }
                if (s.value.questions.isEmpty()) {
                    item {
                        EmptyState(
                            "Nothing asked yet",
                            "Be the first — ask anything about ${product.name}.",
                        )
                    }
                }
            }
        }
    }
}

private fun Product.links(): List<Pair<String, String>> = buildList {
    url?.let { add("Open ${name}" to it) }
    docs?.let { add("Documentation" to it) }
    repo?.let { add("Source" to it) }
    raffSlug?.let {
        add("Downloads on Raff" to "https://raff.aamsdn.space/p/$it")
    }
}.filter { it.second.toHttpUrlOrNull() != null }
