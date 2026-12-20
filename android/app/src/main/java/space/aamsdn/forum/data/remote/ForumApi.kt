package space.aamsdn.forum.data.remote

import okhttp3.MultipartBody
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Multipart
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Part
import retrofit2.http.Path
import retrofit2.http.Query
import space.aamsdn.forum.data.remote.dto.AcceptRequest
import space.aamsdn.forum.data.remote.dto.AskRequest
import space.aamsdn.forum.data.remote.dto.MeResponse
import space.aamsdn.forum.data.remote.dto.MobileAuthRequest
import space.aamsdn.forum.data.remote.dto.MobileAuthResponse
import space.aamsdn.forum.data.remote.dto.ModerationRequest
import space.aamsdn.forum.data.remote.dto.OkResponse
import space.aamsdn.forum.data.remote.dto.ProductPageResponse
import space.aamsdn.forum.data.remote.dto.ProductPatch
import space.aamsdn.forum.data.remote.dto.ProductResponse
import space.aamsdn.forum.data.remote.dto.ProductsResponse
import space.aamsdn.forum.data.remote.dto.QuestionResponse
import space.aamsdn.forum.data.remote.dto.QuestionsResponse
import space.aamsdn.forum.data.remote.dto.ReplyRequest
import space.aamsdn.forum.data.remote.dto.ReplyResponse
import space.aamsdn.forum.data.remote.dto.RepliesResponse
import space.aamsdn.forum.data.remote.dto.ThreadDetailResponse
import space.aamsdn.forum.data.remote.dto.UploadResponse
import space.aamsdn.forum.data.remote.dto.VoteRequest
import space.aamsdn.forum.data.remote.dto.VoteResponse

/**
 * The Forum One REST surface (/api/v1). The web UI and this app share it.
 */
interface ForumApi {

    /* session */

    @POST("api/auth/mobile")
    suspend fun mobileAuth(@Body body: MobileAuthRequest): MobileAuthResponse

    @POST("api/auth/logout")
    suspend fun logout(): OkResponse

    @GET("api/v1/me")
    suspend fun me(): MeResponse

    /* catalog */

    @GET("api/v1/products")
    suspend fun products(): ProductsResponse

    @GET("api/v1/products/{idOrSlug}")
    suspend fun product(@Path("idOrSlug") idOrSlug: String): ProductPageResponse

    @POST("api/v1/products")
    suspend fun createProduct(@Body body: ProductPatch): ProductResponse

    @PATCH("api/v1/products/{idOrSlug}")
    suspend fun updateProduct(
        @Path("idOrSlug") idOrSlug: String,
        @Body body: ProductPatch,
    ): ProductResponse

    @DELETE("api/v1/products/{idOrSlug}")
    suspend fun deleteProduct(@Path("idOrSlug") idOrSlug: String): OkResponse

    @Multipart
    @POST("api/v1/uploads")
    suspend fun uploadImage(
        @Part file: MultipartBody.Part,
        @Part kind: MultipartBody.Part,
        @Part slug: MultipartBody.Part,
    ): UploadResponse

    /* questions */

    @GET("api/v1/questions")
    suspend fun questions(
        @Query("sort") sort: String? = null,
        @Query("status") status: String? = null,
        @Query("scope") scope: String? = null,
        @Query("q") query: String? = null,
        @Query("limit") limit: Int = 40,
    ): QuestionsResponse

    @GET("api/v1/questions/{id}")
    suspend fun question(
        @Path("id") id: String,
        @Query("view") recordView: Int? = null,
    ): ThreadDetailResponse

    @POST("api/v1/questions")
    suspend fun ask(@Body body: AskRequest): QuestionResponse

    @PATCH("api/v1/questions/{id}")
    suspend fun moderate(
        @Path("id") id: String,
        @Body body: ModerationRequest,
    ): QuestionResponse

    /* replies */

    @GET("api/v1/questions/{id}/replies")
    suspend fun replies(@Path("id") threadId: String): RepliesResponse

    @POST("api/v1/questions/{id}/replies")
    suspend fun answer(
        @Path("id") threadId: String,
        @Body body: ReplyRequest,
    ): ReplyResponse

    @POST("api/v1/replies/{id}/accept")
    suspend fun accept(
        @Path("id") replyId: String,
        @Body body: AcceptRequest,
    ): QuestionResponse

    /* votes */

    @POST("api/v1/votes")
    suspend fun vote(@Body body: VoteRequest): VoteResponse
}

/** Non-2xx responses carry `{ "error": "..." }`; surface that message. */
class ApiException(
    val code: Int,
    message: String,
) : Exception(message)

suspend fun <T> apiCall(block: suspend () -> T): T = try {
    block()
} catch (e: retrofit2.HttpException) {
    val raw = e.response()?.errorBody()?.string().orEmpty()
    val message = Regex("\"error\"\\s*:\\s*\"([^\"]+)\"")
        .find(raw)?.groupValues?.get(1)
        ?: "Request failed (${e.code()})"
    throw ApiException(e.code(), message)
}
