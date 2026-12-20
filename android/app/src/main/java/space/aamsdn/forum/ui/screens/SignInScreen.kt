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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.navigation.NavController
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.userProfileChangeRequest
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import space.aamsdn.forum.BuildConfig
import space.aamsdn.forum.data.auth.SessionManager
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.IonGradient
import space.aamsdn.forum.ui.theme.ForumMuted
import javax.inject.Inject

@HiltViewModel
class SignInViewModel @Inject constructor(
    private val session: SessionManager,
) : ViewModel() {

    private val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    val firebaseAvailable: Boolean get() = BuildConfig.FIREBASE_ENABLED

    val googleAvailable: Boolean
        get() = BuildConfig.FIREBASE_ENABLED && BuildConfig.GOOGLE_WEB_CLIENT_ID.isNotBlank()

    fun signInWithPassword(password: String, onDone: (Boolean) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                session.signInWithPassword(password)
                onDone(true)
            } catch (e: Exception) {
                _error.value = e.message ?: "Sign-in failed"
                onDone(false)
            } finally {
                _busy.value = false
            }
        }
    }

    fun signInWithEmail(email: String, password: String, onDone: (Boolean) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                val auth = FirebaseAuth.getInstance()
                val result = auth.signInWithEmailAndPassword(email, password).await()
                val idToken = result.user?.getIdToken(true)?.await()?.token
                    ?: error("Could not get a Firebase token")
                session.signInWithIdToken(idToken)
                onDone(true)
            } catch (e: Exception) {
                _error.value = friendly(e.message)
                onDone(false)
            } finally {
                _busy.value = false
            }
        }
    }

    fun signUpWithEmail(name: String, email: String, password: String, onDone: (Boolean) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                val auth = FirebaseAuth.getInstance()
                val result = auth.createUserWithEmailAndPassword(email, password).await()
                result.user?.updateProfile(userProfileChangeRequest { displayName = name })?.await()
                val idToken = result.user?.getIdToken(true)?.await()?.token
                    ?: error("Could not get a Firebase token")
                session.signInWithIdToken(idToken)
                onDone(true)
            } catch (e: Exception) {
                _error.value = friendly(e.message)
                onDone(false)
            } finally {
                _busy.value = false
            }
        }
    }

    fun signInWithGoogle(idToken: String, onDone: (Boolean) -> Unit) {
        viewModelScope.launch {
            _busy.value = true
            _error.value = null
            try {
                val auth = FirebaseAuth.getInstance()
                val credential = GoogleAuthProvider.getCredential(idToken, null)
                val result = auth.signInWithCredential(credential).await()
                val forumToken = result.user?.getIdToken(true)?.await()?.token
                    ?: error("Could not get a Firebase token")
                session.signInWithIdToken(forumToken)
                onDone(true)
            } catch (e: Exception) {
                _error.value = friendly(e.message)
                onDone(false)
            } finally {
                _busy.value = false
            }
        }
    }

    fun setError(message: String?) {
        _error.value = message
    }

    private fun friendly(message: String?): String = when {
        message == null -> "Sign-in failed"
        message.contains("network", ignoreCase = true) -> "Network error — check your connection."
        message.contains("password is invalid", ignoreCase = true) ||
            message.contains("INVALID_LOGIN_CREDENTIALS", ignoreCase = true) ||
            message.contains("credential is incorrect", ignoreCase = true) -> "Wrong email or password."
        else -> message
    }
}

@Composable
fun SignInScreen(
    navController: NavController,
    appViewModel: AppViewModel,
    viewModel: SignInViewModel = hiltViewModel(),
) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var instancePassword by rememberSaveable { mutableStateOf("") }
    var name by rememberSaveable { mutableStateOf("") }
    var registering by rememberSaveable { mutableStateOf(false) }

    val finish: (Boolean) -> Unit = { ok ->
        if (ok) {
            appViewModel.refresh()
            navController.popBackStack()
        }
    }

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = { navController.popBackStack() }) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
            }
            Eyebrow("sign in", Modifier.weight(1f))
        }

        Text("Join the floor", style = MaterialTheme.typography.headlineSmall)
        Text(
            "Sign in to vote, accept answers and post as yourself. Guests can still ask and answer.",
            style = MaterialTheme.typography.bodySmall,
            color = ForumMuted,
        )

        if (viewModel.googleAvailable) {
            GradientButton("Continue with Google", busy) {
                scope.launch {
                    try {
                        val manager = CredentialManager.create(context)
                        val option = GetGoogleIdOption.Builder()
                            .setServerClientId(BuildConfig.GOOGLE_WEB_CLIENT_ID)
                            .setFilterByAuthorizedAccounts(false)
                            .build()
                        val request = GetCredentialRequest.Builder()
                            .addCredentialOption(option)
                            .build()
                        val response = manager.getCredential(context, request)
                        val google = response.credential as? GoogleIdTokenCredential
                            ?: error("Unexpected credential")
                        viewModel.signInWithGoogle(google.idToken, finish)
                    } catch (e: GetCredentialCancellationException) {
                        // User dismissed the sheet.
                    } catch (e: Exception) {
                        viewModel.setError(e.message ?: "Google sign-in failed")
                    }
                }
            }
            Text(
                "or use email",
                style = MaterialTheme.typography.labelSmall,
                color = ForumMuted,
                modifier = Modifier.align(Alignment.CenterHorizontally),
            )
        }

        if (viewModel.firebaseAvailable) {
            if (registering) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Name") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text("Email") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth(),
            )
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text("Password") },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth(),
            )
            GradientButton(
                if (registering) "Create account" else "Sign in with email",
                busy,
            ) {
                if (registering) {
                    viewModel.signUpWithEmail(name.trim(), email.trim(), password, finish)
                } else {
                    viewModel.signInWithEmail(email.trim(), password, finish)
                }
            }
            Text(
                if (registering) "Have an account? Sign in instead" else "New here? Create an account",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.secondary,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clickable { registering = !registering },
            )
        }

        // Instance password: the owner fallback, always available.
        Text(
            "instance password",
            style = MaterialTheme.typography.labelSmall,
            color = ForumMuted,
            modifier = Modifier.padding(top = 8.dp),
        )
        OutlinedTextField(
            value = instancePassword,
            onValueChange = { instancePassword = it },
            label = { Text("Owner password") },
            singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth(),
        )
        GradientButton("Sign in as owner", busy) {
            viewModel.signInWithPassword(instancePassword, finish)
        }

        if (error != null) {
            Text(
                error!!,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.error,
            )
        }

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun GradientButton(text: String, busy: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(999.dp)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(48.dp)
            .clip(shape)
            .background(IonGradient)
            .clickable(enabled = !busy, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        if (busy) {
            CircularProgressIndicator(
                color = MaterialTheme.colorScheme.onPrimary,
                strokeWidth = 2.dp,
                modifier = Modifier.size(18.dp),
            )
        } else {
            Text(text, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onPrimary)
        }
    }
}
