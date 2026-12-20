package space.aamsdn.forum.ui.state

/** Simple loading wrapper shared by every screen. */
sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Ready<T>(val value: T) : UiState<T>
    data class Failed(val message: String) : UiState<Nothing>
}

inline fun <T> UiState<T>.onReady(block: (T) -> Unit) {
    if (this is UiState.Ready) block(value)
}
