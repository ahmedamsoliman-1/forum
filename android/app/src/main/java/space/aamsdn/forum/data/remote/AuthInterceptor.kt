package space.aamsdn.forum.data.remote

import okhttp3.Interceptor
import okhttp3.Response
import space.aamsdn.forum.data.auth.SessionManager
import javax.inject.Inject
import javax.inject.Singleton

/** Adds the Bearer session to every Forum One API call. */
@Singleton
class AuthInterceptor @Inject constructor(
    private val session: SessionManager,
) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request()
        val token = session.token.value
        val authorized = if (token != null) {
            request.newBuilder()
                .header("Authorization", "Bearer $token")
                .build()
        } else {
            request
        }
        return chain.proceed(authorized)
    }
}
