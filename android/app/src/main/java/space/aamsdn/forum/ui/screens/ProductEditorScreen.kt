package space.aamsdn.forum.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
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
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.ProductPatch
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.StatusChip
import space.aamsdn.forum.ui.components.categoryLabel
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted
import space.aamsdn.forum.ui.state.UiState
import java.io.File
import java.io.FileOutputStream
import javax.inject.Inject

data class EditorForm(
    var name: String = "",
    var slug: String = "",
    var tagline: String = "",
    var description: String = "",
    var category: String = "web",
    var status: String = "live",
    var tags: String = "",
    var url: String = "",
    var docs: String = "",
    var repo: String = "",
    var raffSlug: String = "",
    var maintainers: String = "",
    var logo: String = "",
    var cover: String = "",
)

@HiltViewModel
class ProductEditorViewModel @Inject constructor(
    private val api: ForumApi,
    savedStateHandle: SavedStateHandle,
) : ViewModel() {

    /** null = create a new product. */
    val idOrSlug: String? = savedStateHandle.get<String>("idOrSlug")

    private val _state = MutableStateFlow<UiState<EditorForm>>(UiState.Loading)
    val state: StateFlow<UiState<EditorForm>> = _state

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy

    private val _message = MutableStateFlow<String?>(null)
    val message: StateFlow<String?> = _message

    private var original: Product? = null

    init {
        if (idOrSlug == null) {
            _state.value = UiState.Ready(EditorForm())
        } else {
            load()
        }
    }

    private fun load() {
        viewModelScope.launch {
            try {
                val page = apiCall { api.product(idOrSlug!!) }
                original = page.product
                val p = page.product
                _state.value = UiState.Ready(
                    EditorForm(
                        name = p.name,
                        slug = p.slug,
                        tagline = p.tagline,
                        description = p.description,
                        category = p.category,
                        status = p.status,
                        tags = p.tags.joinToString(", "),
                        url = p.url.orEmpty(),
                        docs = p.docs.orEmpty(),
                        repo = p.repo.orEmpty(),
                        raffSlug = p.raffSlug.orEmpty(),
                        maintainers = p.maintainers.joinToString(", "),
                        logo = p.logo.orEmpty(),
                        cover = p.cover.orEmpty(),
                    ),
                )
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Could not load the product")
            }
        }
    }

    fun uploadImage(kind: String, uri: Uri, context: android.content.Context, onDone: (String?) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _message.value = null
            try {
                val file = File(context.cacheDir, "upload-${System.currentTimeMillis()}")
                context.contentResolver.openInputStream(uri)?.use { input ->
                    FileOutputStream(file).use { output -> input.copyTo(output) }
                } ?: error("Could not read the image")
                val ext = file.extension.ifBlank { "png" }.lowercase()
                val media = when (ext) {
                    "jpg", "jpeg" -> "image/jpeg"
                    "svg" -> "image/svg+xml"
                    "webp" -> "image/webp"
                    "gif" -> "image/gif"
                    "avif" -> "image/avif"
                    else -> "image/png"
                }
                val part = MultipartBody.Part.createFormData(
                    "file",
                    "upload.$ext",
                    file.asRequestBody(media.toMediaType()),
                )
                val kindPart = MultipartBody.Part.createFormData("kind", kind)
                val slugPart = MultipartBody.Part.createFormData("slug", slugForUpload())
                val response = apiCall { api.uploadImage(part, kindPart, slugPart) }
                onDone(response.ref)
                file.delete()
            } catch (e: Exception) {
                _message.value = e.message ?: "Upload failed"
                onDone(null)
            } finally {
                _busy.value = false
            }
        }
    }

    private fun slugForUpload(): String {
        val ready = (_state.value as? UiState.Ready)?.value ?: return ""
        return ready.slug.ifBlank { ready.name.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-') }
    }

    fun save(form: EditorForm, onDone: (String?) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _message.value = null
            try {
                val patch = ProductPatch(
                    name = form.name.trim(),
                    slug = form.slug.trim().ifBlank { null },
                    tagline = form.tagline.trim(),
                    description = form.description,
                    category = form.category,
                    status = form.status,
                    tags = form.tags.split(",").map { it.trim() }.filter { it.isNotEmpty() },
                    url = form.url.trim().ifBlank { null },
                    docs = form.docs.trim().ifBlank { null },
                    repo = form.repo.trim().ifBlank { null },
                    raffSlug = form.raffSlug.trim().ifBlank { null },
                    maintainers = form.maintainers.split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() },
                    logo = form.logo.trim().ifBlank { null },
                    cover = form.cover.trim().ifBlank { null },
                )
                val saved = if (original == null) {
                    apiCall { api.createProduct(patch) }.product
                } else {
                    apiCall { api.updateProduct(original!!.slug, patch) }.product
                }
                onDone(saved.slug)
            } catch (e: Exception) {
                _message.value = e.message ?: "Could not save"
                onDone(null)
            } finally {
                _busy.value = false
            }
        }
    }
}

private val Categories = listOf(
    "web", "mobile", "desktop", "cli", "extension", "service", "infra", "experiment",
)

private val Statuses = listOf("live", "beta", "building", "archived")

@Composable
fun ProductEditorScreen(
    navController: NavController,
    idOrSlug: String?,
    viewModel: ProductEditorViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val message by viewModel.message.collectAsStateWithLifecycle()
    val context = LocalContext.current

    when (val s = state) {
        is UiState.Loading -> LoadingState()
        is UiState.Failed -> ErrorState(s.message, Modifier.padding(16.dp)) { navController.popBackStack() }
        is UiState.Ready -> Editor(
            navController = navController,
            viewModel = viewModel,
            isNew = idOrSlug == null,
            busy = busy,
            message = message,
            initial = s.value,
            context = context,
        )
    }
}

@Composable
private fun Editor(
    navController: NavController,
    viewModel: ProductEditorViewModel,
    isNew: Boolean,
    busy: Boolean,
    message: String?,
    initial: EditorForm,
    context: android.content.Context,
) {
    var name by rememberSaveable { mutableStateOf(initial.name) }
    var slug by rememberSaveable { mutableStateOf(initial.slug) }
    var tagline by rememberSaveable { mutableStateOf(initial.tagline) }
    var description by rememberSaveable { mutableStateOf(initial.description) }
    var category by rememberSaveable { mutableStateOf(initial.category) }
    var status by rememberSaveable { mutableStateOf(initial.status) }
    var tags by rememberSaveable { mutableStateOf(initial.tags) }
    var url by rememberSaveable { mutableStateOf(initial.url) }
    var docs by rememberSaveable { mutableStateOf(initial.docs) }
    var repo by rememberSaveable { mutableStateOf(initial.repo) }
    var raffSlug by rememberSaveable { mutableStateOf(initial.raffSlug) }
    var maintainers by rememberSaveable { mutableStateOf(initial.maintainers) }
    var logo by rememberSaveable { mutableStateOf(initial.logo) }
    var cover by rememberSaveable { mutableStateOf(initial.cover) }

    val logoPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        uri?.let { viewModel.uploadImage("logo", it, context) { ref -> ref?.let { logo = it } } }
    }
    val coverPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        uri?.let { viewModel.uploadImage("cover", it, context) { ref -> ref?.let { cover = it } } }
    }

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
            Column(Modifier.weight(1f)) {
                Eyebrow("console")
                Text(
                    if (isNew) "New product" else "Edit product",
                    style = MaterialTheme.typography.headlineSmall,
                )
            }
        }

        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Name") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = slug, onValueChange = { slug = it }, label = { Text("Slug") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = tagline, onValueChange = { tagline = it }, label = { Text("Tagline") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = description, onValueChange = { description = it }, label = { Text("Description (markdown)") }, minLines = 4, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())

            Text("Category", style = MaterialTheme.typography.titleSmall)
            Row(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Categories.forEach { key ->
                    FilterChip(categoryLabel(key), category == key) { category = key }
                }
            }

            Text("Status", style = MaterialTheme.typography.titleSmall)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Statuses.forEach { key ->
                    FilterChip(key, status == key) { status = key }
                }
            }

            OutlinedTextField(value = tags, onValueChange = { tags = it }, label = { Text("Tags (comma separated)") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = url, onValueChange = { url = it }, label = { Text("App URL") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = docs, onValueChange = { docs = it }, label = { Text("Docs URL") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = repo, onValueChange = { repo = it }, label = { Text("Repo URL") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = raffSlug, onValueChange = { raffSlug = it }, label = { Text("Raff slug (downloads)") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = maintainers, onValueChange = { maintainers = it }, label = { Text("Maintainers (emails)") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())

            ImageField("Logo", logo, busy) { logoPicker.launch("image/*") }
            ImageField("Cover", cover, busy) { coverPicker.launch("image/*") }

            if (message != null) {
                Text(message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
            }

            FilterChip(
                if (busy) "Saving…" else if (isNew) "Create product" else "Save changes",
                active = true,
                onClick = {
                    if (name.isNotBlank() && !busy) {
                        viewModel.save(
                            EditorForm(
                                name = name, slug = slug, tagline = tagline, description = description,
                                category = category, status = status, tags = tags, url = url, docs = docs,
                                repo = repo, raffSlug = raffSlug, maintainers = maintainers,
                                logo = logo, cover = cover,
                            ),
                        ) { savedSlug ->
                            if (savedSlug != null) {
                                navController.popBackStack()
                            }
                        }
                    }
                },
                modifier = Modifier.align(Alignment.End),
            )

            Box(Modifier.height(30.dp))
        }
    }
}

@Composable
private fun ImageField(label: String, value: String, busy: Boolean, onPick: () -> Unit) {
    val shape = RoundedCornerShape(12.dp)
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(label, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f))
            Text(
                if (busy) "Uploading…" else if (value.isBlank()) "Choose image" else "Replace",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.secondary,
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .clickable(enabled = !busy, onClick = onPick)
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            )
        }
        if (value.isNotBlank()) {
            Text(
                value,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier
                    .padding(top = 4.dp)
                    .clip(RoundedCornerShape(8.dp)),
            )
        }
        Box(
            Modifier
                .fillMaxWidth()
                .height(52.dp)
                .padding(top = 6.dp)
                .clip(shape)
                .background(ForumLine.copy(alpha = 0.4f), shape)
                .clickable(enabled = !busy, onClick = onPick),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                if (value.isBlank()) "Tap to pick a $label image" else "$label set — tap to replace",
                style = MaterialTheme.typography.bodySmall,
                color = ForumMuted,
            )
        }
    }
}
