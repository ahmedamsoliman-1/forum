package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.PushPin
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
import androidx.compose.ui.graphics.vector.ImageVector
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
import space.aamsdn.forum.data.remote.ApiException
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.AcceptRequest
import space.aamsdn.forum.data.remote.dto.ModerationRequest
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.data.remote.dto.Reply
import space.aamsdn.forum.data.remote.dto.ReplyRequest
import space.aamsdn.forum.data.remote.dto.VoteRequest
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ErrorState
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.LoadingState
import space.aamsdn.forum.ui.components.RoleBadge
import space.aamsdn.forum.ui.components.StatusChip
import space.aamsdn.forum.ui.components.VoteControl
import space.aamsdn.forum.ui.components.relativeTime
import space.aamsdn.forum.ui.state.UiState
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumMuted
import space.aamsdn.forum.ui.theme.IonSuccess
import javax.inject.Inject

data class ThreadState(
    val question: Question,
    val replies: List<Reply>,
    val viewerIsAsker: Boolean,
    val canModerate: Boolean,
)

@HiltViewModel
class ThreadViewModel @Inject constructor(
    private val api: ForumApi,
    private val session: SessionManager,
    savedStateHandle: SavedStateHandle,
) : ViewModel() {

    private val id: String = savedStateHandle.get<String>("id").orEmpty()

    private val _state = MutableStateFlow<UiState<ThreadState>>(UiState.Loading)
    val state: StateFlow<UiState<ThreadState>> = _state

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy

    private val _message = MutableStateFlow<String?>(null)
    val message: StateFlow<String?> = _message

    init {
        load(recordView = true)
    }

    fun load(recordView: Boolean = false) {
        viewModelScope.launch {
            try {
                val detail = apiCall { api.question(id, if (recordView) 1 else null) }
                _state.value = UiState.Ready(
                    ThreadState(
                        question = detail.question,
                        replies = detail.replies,
                        viewerIsAsker = detail.viewerIsAsker ?: false,
                        canModerate = session.role == "owner" || session.role == "maintainer",
                    ),
                )
            } catch (e: Exception) {
                _state.value = UiState.Failed(e.message ?: "Something went wrong")
            }
        }
    }

    fun vote(target: String, targetId: String, dir: Int) {
        viewModelScope.launch {
            try {
                apiCall { api.vote(VoteRequest(target, targetId, dir)) }
                load()
            } catch (e: ApiException) {
                _message.value = e.message
            } catch (e: Exception) {
                _message.value = e.message ?: "Vote failed"
            }
        }
    }

    fun reply(body: String, guestName: String?, onDone: (Boolean) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            try {
                apiCall { api.answer(id, ReplyRequest(body = body, name = guestName?.trim()?.takeIf { it.isNotEmpty() })) }
                load()
                onDone(true)
            } catch (e: Exception) {
                _message.value = e.message ?: "Could not post the answer"
                onDone(false)
            } finally {
                _busy.value = false
            }
        }
    }

    fun accept(replyId: String) {
        viewModelScope.launch {
            try {
                apiCall { api.accept(replyId, AcceptRequest(threadId = id)) }
                load()
            } catch (e: Exception) {
                _message.value = e.message ?: "Could not accept that answer"
            }
        }
    }

    fun moderate(status: String? = null, pinned: Boolean? = null, locked: Boolean? = null) {
        viewModelScope.launch {
            try {
                apiCall { api.moderate(id, ModerationRequest(status, pinned, locked)) }
                load()
            } catch (e: Exception) {
                _message.value = e.message ?: "Could not update the question"
            }
        }
    }

    fun clearMessage() {
        _message.value = null
    }
}

@Composable
fun ThreadScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    threadId: String,
    viewModel: ThreadViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val message by viewModel.message.collectAsStateWithLifecycle()

    var replyText by rememberSaveable { mutableStateOf("") }
    var guestName by rememberSaveable { mutableStateOf("") }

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
            Eyebrow("question", Modifier.weight(1f))
        }

        when (val s = state) {
            is UiState.Loading -> LoadingState()
            is UiState.Failed -> ErrorState(s.message, Modifier.padding(16.dp)) { viewModel.load() }
            is UiState.Ready -> {
                val data = s.value
                val question = data.question
                LazyColumn(
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.weight(1f),
                ) {
                    item {
                        Column {
                            Text(question.title, style = MaterialTheme.typography.headlineSmall)
                            Row(
                                Modifier.padding(top = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                StatusChip(question.status)
                                Text(question.authorName, style = MaterialTheme.typography.bodySmall, color = ForumMuted)
                                RoleBadge(question.authorRole)
                                Text(relativeTime(question.createdAt), style = MaterialTheme.typography.bodySmall, color = ForumFaint)
                            }
                        }
                    }

                    item {
                        ForumCard {
                            Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                                VoteControl(
                                    votes = question.votes,
                                    viewerVote = question.viewerVote,
                                    enabled = appViewModel.signedIn,
                                    onVote = { dir -> viewModel.vote("thread", question.id, dir) },
                                )
                                Text(
                                    question.body,
                                    style = MaterialTheme.typography.bodyMedium,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                            if (data.canModerate) {
                                Row(
                                    Modifier.padding(top = 12.dp),
                                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                                ) {
                                    MiniAction(
                                        icon = Icons.Outlined.PushPin,
                                        label = if (question.pinned) "Unpin" else "Pin",
                                    ) { viewModel.moderate(pinned = !question.pinned) }
                                    MiniAction(
                                        icon = Icons.Outlined.Lock,
                                        label = if (question.locked) "Unlock" else "Lock",
                                    ) { viewModel.moderate(locked = !question.locked) }
                                    MiniAction(
                                        icon = Icons.Outlined.Lock,
                                        label = if (question.status == "closed") "Reopen" else "Close",
                                    ) {
                                        viewModel.moderate(status = if (question.status == "closed") "open" else "closed")
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text(
                            "${question.replyCount} answers",
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.padding(top = 6.dp),
                        )
                    }

                    val accepted = data.replies.filter { it.id == question.acceptedReplyId }
                    val rest = data.replies.filter { it.id != question.acceptedReplyId }
                        .sortedWith(compareByDescending<Reply> { it.votes }.thenBy { it.createdAt })

                    items(accepted + rest, key = { it.id }) { reply ->
                        ReplyCard(
                            reply = reply,
                            accepted = reply.id == question.acceptedReplyId,
                            canAccept = data.viewerIsAsker || data.canModerate,
                            signedIn = appViewModel.signedIn,
                            onVote = { dir -> viewModel.vote("reply", reply.id, dir) },
                            onAccept = { viewModel.accept(reply.id) },
                        )
                    }
                }

                if (!question.locked) {
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 10.dp),
                    ) {
                        if (message != null) {
                            Text(
                                message!!,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.error,
                                modifier = Modifier.padding(bottom = 6.dp),
                            )
                        }
                        if (!appViewModel.signedIn) {
                            OutlinedTextField(
                                value = guestName,
                                onValueChange = { guestName = it },
                                placeholder = { Text("Your name (posting as a guest)") },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 8.dp),
                            )
                        }
                        OutlinedTextField(
                            value = replyText,
                            onValueChange = { replyText = it },
                            placeholder = { Text("Add your answer…") },
                            minLines = 2,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .padding(top = 8.dp),
                            horizontalArrangement = Arrangement.End,
                        ) {
                            FilterChip(
                                if (busy) "Posting…" else "Post answer",
                                active = true,
                            ) {
                                val nameOk = appViewModel.signedIn || guestName.isNotBlank()
                                if (replyText.isNotBlank() && nameOk && !busy) {
                                    viewModel.reply(replyText.trim(), guestName) { ok ->
                                        if (ok) replyText = ""
                                    }
                                }
                            }
                        }
                    }
                } else {
                    Text(
                        "This question is locked — new answers are disabled.",
                        style = MaterialTheme.typography.bodySmall,
                        color = ForumFaint,
                        modifier = Modifier.padding(16.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun ReplyCard(
    reply: Reply,
    accepted: Boolean,
    canAccept: Boolean,
    signedIn: Boolean,
    onVote: (Int) -> Unit,
    onAccept: () -> Unit,
) {
    ForumCard {
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            VoteControl(
                votes = reply.votes,
                viewerVote = reply.viewerVote,
                enabled = signedIn,
                onVote = onVote,
            )
            Column(Modifier.weight(1f)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(reply.authorName, style = MaterialTheme.typography.titleSmall)
                    RoleBadge(reply.authorRole)
                    if (accepted) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(3.dp),
                        ) {
                            Icon(Icons.Filled.Check, contentDescription = null, tint = IonSuccess, modifier = Modifier.size(13.dp))
                            Text("accepted", style = MaterialTheme.typography.labelSmall, color = IonSuccess)
                        }
                    }
                }
                Text(
                    reply.body,
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(top = 6.dp),
                )
                if (canAccept && !accepted) {
                    Text(
                        "Accept this answer",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.secondary,
                        modifier = Modifier
                            .padding(top = 8.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .clickable(onClick = onAccept)
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun MiniAction(icon: ImageVector, label: String, onClick: () -> Unit) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 4.dp),
    ) {
        Icon(icon, contentDescription = label, tint = ForumMuted, modifier = Modifier.size(13.dp))
        Text(label, style = MaterialTheme.typography.labelMedium, color = ForumMuted)
    }
}
