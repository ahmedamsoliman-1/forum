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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.navigation.NavController
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.debounce
import kotlinx.coroutines.launch
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.ui.components.EmptyState
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.ProductRow
import space.aamsdn.forum.ui.components.categoryLabel
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.state.UiState
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import javax.inject.Inject

@OptIn(FlowPreview::class)
@HiltViewModel
class CatalogViewModel @Inject constructor(
    private val api: ForumApi,
) : ViewModel() {

    data class Filters(val query: String = "", val category: String? = null)

    private val filters = MutableStateFlow(Filters())
    val filtersState: StateFlow<Filters> = filters

    private val _state = MutableStateFlow<UiState<List<Product>>>(UiState.Loading)
    val state: StateFlow<UiState<List<Product>>> = _state

    private var all: List<Product> = emptyList()

    init {
        viewModelScope.launch {
            filters.debounce(120).collect { apply() }
        }
        load()
    }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState.Loading
            try {
                all = apiCall { api.products().products }
                apply()
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }

    fun setQuery(value: String) {
        filters.value = filters.value.copy(query = value)
    }

    fun setCategory(value: String?) {
        filters.value = filters.value.copy(category = value)
        apply()
    }

    private fun apply() {
        val f = filters.value
        val q = f.query.trim().lowercase()
        val filtered = all.filter { product ->
            (f.category == null || product.category == f.category) &&
                (q.isEmpty() || product.name.lowercase().contains(q) ||
                    product.tagline.lowercase().contains(q) ||
                    product.tags.any { it.lowercase().contains(q) })
        }.sortedWith(compareByDescending<Product> { it.status != "archived" }.thenBy { it.name.lowercase() })
        _state.value = UiState.Ready(filtered)
    }
}

@Composable
fun ProductsScreen(
    navController: NavController,
    viewModel: CatalogViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val filters by viewModel.filtersState.collectAsStateWithLifecycle()
    var query by rememberSaveable { mutableStateOf("") }

    val categories = (state as? UiState.Ready)?.value
        ?.map { it.category }?.distinct()?.sorted().orEmpty()

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .padding(horizontal = 16.dp),
    ) {
        Text("Catalog", style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(top = 14.dp))

        OutlinedTextField(
            value = query,
            onValueChange = {
                query = it
                viewModel.setQuery(it)
            },
            placeholder = { Text("Search products…", style = MaterialTheme.typography.bodyMedium) },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 12.dp),
        )

        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            FilterChip("All", filters.category == null) { viewModel.setCategory(null) }
            categories.forEach { key ->
                FilterChip(categoryLabel(key), filters.category == key) { viewModel.setCategory(key) }
            }
        }

        when (val s = state) {
            is UiState.Loading -> LoadingState(Modifier.padding(top = 20.dp))
            is UiState.Failed -> ErrorState(s.message) { viewModel.load() }
            is UiState.Ready -> {
                if (s.value.isEmpty()) {
                    EmptyState(
                        "Nothing matches",
                        "Try another search or clear the category filter.",
                        Modifier.padding(top = 16.dp),
                    )
                } else {
                    LazyColumn(
                        contentPadding = PaddingValues(top = 14.dp, bottom = 170.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        items(s.value, key = { it.id }) { product ->
                            ProductRow(product) { navController.navigate(Routes.product(product.slug)) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun FilterChip(label: String, active: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(999.dp)
    val tint = if (active) MaterialTheme.colorScheme.primary else ForumFaint
    Text(
        text = label,
        style = MaterialTheme.typography.labelMedium,
        color = tint,
        modifier = modifier
            .clip(shape)
            .background(
                if (active) MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)
                else ForumLine.copy(alpha = 0.5f),
                shape,
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}
