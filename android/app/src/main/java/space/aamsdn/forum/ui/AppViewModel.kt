package space.aamsdn.forum.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import space.aamsdn.forum.data.auth.SessionManager
import space.aamsdn.forum.data.remote.dto.MeUser
import javax.inject.Inject

/** App-wide session state: who is signed in, with what role. */
@HiltViewModel
class AppViewModel @Inject constructor(
    val session: SessionManager,
) : ViewModel() {

    val user: StateFlow<MeUser?> = session.user

    val signedIn: Boolean get() = session.signedIn

    val canModerate: Boolean
        get() = session.role == "owner" || session.role == "maintainer"

    val isOwner: Boolean
        get() = session.role == "owner"

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _busy.value = true
            try {
                session.refresh()
            } catch (_: Exception) {
                // Offline or server hiccup: keep the cached identity.
            } finally {
                _busy.value = false
            }
        }
    }

    fun signOut(onDone: () -> Unit) {
        viewModelScope.launch {
            session.signOut()
            onDone()
        }
    }
}
