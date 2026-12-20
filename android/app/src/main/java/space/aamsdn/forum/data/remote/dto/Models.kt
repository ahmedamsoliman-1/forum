package space.aamsdn.forum.data.remote.dto

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

/* -------------------------------------------------------------------------- */
/*                              Shared / session                              */
/* -------------------------------------------------------------------------- */

@Serializable
data class MeUser(
    val id: String,
    val email: String,
    val name: String,
    val role: String = "member",
) {
    fun toJson(): String = meJson.encodeToString(this)

    companion object {
        private val meJson = Json { ignoreUnknownKeys = true }

        fun fromJson(value: String): MeUser = meJson.decodeFromString(value)
    }
}

@Serializable
data class MeResponse(
    val signedIn: Boolean,
    val user: MeUser? = null,
)

@Serializable
data class MobileAuthRequest(
    val idToken: String? = null,
    val password: String? = null,
    val device: String? = null,
)

@Serializable
data class MobileAuthResponse(
    val ok: Boolean = true,
    val token: String,
    @SerialName("tokenType") val tokenType: String = "Bearer",
    @SerialName("expiresIn") val expiresIn: Long = 0,
    val user: MeUser,
)

/* -------------------------------------------------------------------------- */
/*                                  Products                                  */
/* -------------------------------------------------------------------------- */

@Serializable
data class Product(
    val id: String,
    val slug: String,
    val name: String,
    val tagline: String = "",
    val description: String = "",
    val category: String = "web",
    val status: String = "live",
    val tags: List<String> = emptyList(),
    val url: String? = null,
    val docs: String? = null,
    val repo: String? = null,
    val raffSlug: String? = null,
    val maintainers: List<String> = emptyList(),
    val logo: String? = null,
    val cover: String? = null,
    val createdAt: String = "",
    val updatedAt: String = "",
    /* present on catalog summaries */
    val threads: Int = 0,
    val openQuestions: Int = 0,
    val lastActivityAt: String? = null,
)

@Serializable
data class ProductsResponse(val products: List<Product>)

@Serializable
data class ProductResponse(val product: Product)

@Serializable
data class ProductPageResponse(
    val product: Product,
    val questions: List<Question> = emptyList(),
)

@Serializable
data class UploadResponse(
    val ref: String,
    val src: String,
)

/* -------------------------------------------------------------------------- */
/*                                  Questions                                 */
/* -------------------------------------------------------------------------- */

@Serializable
data class Question(
    val id: String,
    val scope: String = "general",
    val productId: String? = null,
    val title: String,
    val body: String = "",
    val tags: List<String> = emptyList(),
    val authorId: String? = null,
    val guestName: String? = null,
    val status: String = "open",
    val pinned: Boolean = false,
    val locked: Boolean = false,
    val views: Int = 0,
    val votes: Int = 0,
    val replyCount: Int = 0,
    val acceptedReplyId: String? = null,
    val lastActivityAt: String = "",
    val createdAt: String = "",
    val updatedAt: String = "",
    /* meta */
    val productName: String? = null,
    val productSlug: String? = null,
    val authorName: String = "Guest",
    val authorRole: String = "member",
    /* viewer's own vote (-1/0/1) when signed in */
    val viewerVote: Int = 0,
)

@Serializable
data class QuestionsResponse(val questions: List<Question>)

@Serializable
data class Reply(
    val id: String,
    val threadId: String,
    val body: String,
    val authorId: String? = null,
    val guestName: String? = null,
    val isAnswer: Boolean = false,
    val votes: Int = 0,
    val createdAt: String = "",
    val updatedAt: String = "",
    /* meta */
    val authorName: String = "Guest",
    val authorRole: String = "member",
    val viewerVote: Int = 0,
)

@Serializable
data class RepliesResponse(val replies: List<Reply>)

@Serializable
data class ThreadDetailResponse(
    val question: Question,
    val replies: List<Reply> = emptyList(),
    val product: Product? = null,
    /** Server-computed: does the signed-in viewer author this question? */
    val viewerIsAsker: Boolean? = null,
)

@Serializable
data class QuestionResponse(
    val id: String? = null,
    val question: Question,
)

@Serializable
data class ReplyResponse(val reply: Reply)

/* -------------------------------------------------------------------------- */
/*                              Write operations                              */
/* -------------------------------------------------------------------------- */

@Serializable
data class AskRequest(
    val title: String,
    val body: String,
    val scope: String = "general",
    val tags: List<String> = emptyList(),
    /** Guest identity, only used when the caller is not signed in. */
    val name: String? = null,
)

@Serializable
data class ReplyRequest(
    val body: String,
    val name: String? = null,
)

@Serializable
data class VoteRequest(
    val target: String,
    val id: String,
    val dir: Int,
)

@Serializable
data class VoteResponse(
    val votes: Int,
    val state: Int,
)

@Serializable
data class AcceptRequest(
    val threadId: String? = null,
    val accept: Boolean = true,
)

@Serializable
data class ModerationRequest(
    val status: String? = null,
    val pinned: Boolean? = null,
    val locked: Boolean? = null,
)

@Serializable
data class ProductPatch(
    val name: String? = null,
    val slug: String? = null,
    val tagline: String? = null,
    val description: String? = null,
    val category: String? = null,
    val status: String? = null,
    val tags: List<String>? = null,
    val url: String? = null,
    val docs: String? = null,
    val repo: String? = null,
    val raffSlug: String? = null,
    val maintainers: List<String>? = null,
    val logo: String? = null,
    val cover: String? = null,
)

@Serializable
data class OkResponse(val ok: Boolean = true)
