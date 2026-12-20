package space.aamsdn.forum.data.auth

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import space.aamsdn.forum.data.remote.ForumApi
import space.aamsdn.forum.data.remote.apiCall
import space.aamsdn.forum.data.remote.dto.MeResponse
import space.aamsdn.forum.data.remote.dto.MeUser
import space.aamsdn.forum.data.remote.dto.MobileAuthRequest
import space.aamsdn.forum.data.remote.dto.MobileAuthResponse
import java.io.IOException
import javax.inject.Inject
import javax.inject.Singleton

private val Context.sessionStore: DataStore<Preferences> by preferencesDataStore(name = "forum-session")

/**
 * Holds the Bearer session (the same JWT the web UI keeps in its cookie) and
 * the cached identity. Firebase and the instance password both land here via
 * `/api/auth/mobile`.
 */
@Singleton
class SessionManager @Inject constructor(
    @ApplicationContext private val context: Context,
    private val apiProvider: dagger.Lazy<ForumApi>,
) {

    /** Lazy: ForumApi → OkHttp → AuthInterceptor → SessionManager is a cycle otherwise. */
    private val api: ForumApi get() = apiProvider.get()

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val tokenKey = stringPreferencesKey("token")
    private val userKey = stringPreferencesKey("user_json")

    private val _token = MutableStateFlow<String?>(null)
    val token: StateFlow<String?> = _token

    private val _user = MutableStateFlow<MeUser?>(null)
    val user: StateFlow<MeUser?> = _user

    val signedIn: Boolean get() = _token.value != null

    val role: String get() = _user.value?.role ?: "member"

    init {
        scope.launch { restore() }
    }

    private suspend fun restore() {
        try {
            val prefs = context.sessionStore.data.first()
            val token = prefs[tokenKey] ?: return
            _token.value = token
            _user.value = prefs[userKey]?.let { MeUser.fromJson(it) }
            // Refresh identity; a revoked session falls back to signed-out.
            refresh()
        } catch (_: IOException) {
            // First run or unreadable store — stay signed out.
        }
    }

    /** Re-checks /api/v1/me; clears state when the token is no longer valid. */
    suspend fun refresh() {
        val token = _token.value ?: return
        try {
            val me: MeResponse = apiCall { api.me() }
            if (me.signedIn && me.user != null) {
                _user.value = me.user
                persist(token, me.user)
            } else {
                clear()
            }
        } catch (e: space.aamsdn.forum.data.remote.ApiException) {
            if (e.code == 401) clear() else throw e
        }
    }

    /** Exchanges Firebase credentials (or the instance password) for a session. */
    suspend fun signInWithIdToken(idToken: String) {
        adopt(apiCall { api.mobileAuth(MobileAuthRequest(idToken = idToken)) })
    }

    suspend fun signInWithPassword(password: String) {
        adopt(apiCall { api.mobileAuth(MobileAuthRequest(password = password)) })
    }

    private fun adopt(response: MobileAuthResponse) {
        _token.value = response.token
        _user.value = response.user
        scope.launch { persist(response.token, response.user) }
    }

    suspend fun signOut() {
        try {
            apiCall { api.logout() }
        } catch (_: Exception) {
            // Signing out locally even if the network call fails.
        }
        clear()
    }

    private suspend fun persist(token: String, user: MeUser) {
        context.sessionStore.edit { prefs ->
            prefs[tokenKey] = token
            prefs[userKey] = user.toJson()
        }
    }

    private suspend fun clear() {
        _token.value = null
        _user.value = null
        context.sessionStore.edit { prefs ->
            prefs.remove(tokenKey)
            prefs.remove(userKey)
        }
    }

    val tokenFlow: Flow<String?> = context.sessionStore.data.map { it[tokenKey] }
}
