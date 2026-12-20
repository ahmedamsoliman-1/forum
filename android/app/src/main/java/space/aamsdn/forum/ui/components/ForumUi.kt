package space.aamsdn.forum.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Forum
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted
import space.aamsdn.forum.ui.theme.IonAccent
import space.aamsdn.forum.ui.theme.IonAccent2
import space.aamsdn.forum.ui.theme.IonSuccess
import java.time.Instant
import java.time.temporal.ChronoUnit

/** Hairline card used across the app. */
@Composable
fun ForumCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    val shape = RoundedCornerShape(16.dp)
    val base = Modifier
        .fillMaxWidth()
        .clip(shape)
        .background(MaterialTheme.colorScheme.surface)
        .border(1.dp, ForumLine, shape)
    val withClick = if (onClick != null) base.clickable(onClick = onClick) else base
    Column(withClick.then(modifier).padding(16.dp)) { content() }
}

/** Mono uppercase section label. */
@Composable
fun Eyebrow(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text.uppercase(),
        style = MaterialTheme.typography.labelSmall,
        color = ForumFaint,
        modifier = modifier,
    )
}

@Composable
fun StatusChip(status: String, modifier: Modifier = Modifier) {
    val (color, label) = when (status) {
        "live" -> IonSuccess to "live"
        "beta" -> IonAccent2 to "beta"
        "building" -> Color(0xFFFBBF24) to "building"
        "archived" -> ForumFaint to "archived"
        "open" -> IonAccent2 to "open"
        "answered" -> IonSuccess to "answered"
        "closed" -> ForumFaint to "closed"
        else -> ForumMuted to status
    }
    Text(
        text = label,
        style = MaterialTheme.typography.labelSmall,
        color = color,
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .border(1.dp, color.copy(alpha = 0.45f), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
    )
}

@Composable
fun RoleBadge(role: String, modifier: Modifier = Modifier) {
    if (role == "member") return
    val color = if (role == "owner") IonAccent else IonAccent2
    Text(
        text = role,
        style = MaterialTheme.typography.labelSmall,
        color = color,
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .background(color.copy(alpha = 0.14f), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
    )
}

@Composable
fun TagChip(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text,
        style = MaterialTheme.typography.labelSmall,
        color = ForumMuted,
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .background(ForumLine.copy(alpha = 0.5f), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
    )
}

/** The accent gradient used for highlights and the ask button. */
val IonGradient = Brush.linearGradient(listOf(IonAccent, IonAccent2))

@Composable
fun GradientText(text: String, style: androidx.compose.ui.text.TextStyle, modifier: Modifier = Modifier) {
    Text(
        text = text,
        style = style,
        color = Color.White,
        modifier = modifier,
    )
}

/** Compact upvote column like the web's vote control. */
@Composable
fun VoteControl(
    votes: Int,
    viewerVote: Int,
    enabled: Boolean,
    onVote: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val active = viewerVote != 0
    val tint = when {
        viewerVote > 0 -> IonAccent
        viewerVote < 0 -> IonAccent2
        else -> ForumFaint
    }
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, if (active) tint.copy(alpha = 0.5f) else ForumLine, RoundedCornerShape(12.dp))
            .clickable(enabled = enabled) { onVote(if (viewerVote == 1) -1 else 1) }
            .padding(horizontal = 10.dp, vertical = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Icon(
            imageVector = Icons.Filled.ArrowUpward,
            contentDescription = if (viewerVote == 1) "Withdraw vote" else "Upvote",
            tint = tint,
            modifier = Modifier.size(15.dp),
        )
        Text(
            text = votes.toString(),
            style = MaterialTheme.typography.labelMedium,
            color = if (active) tint else MaterialTheme.colorScheme.onSurface,
        )
    }
}

@Composable
fun EmptyState(title: String, body: String, modifier: Modifier = Modifier) {
    ForumCard(modifier = modifier) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(IonAccent.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Outlined.Forum, contentDescription = null, tint = IonAccent, modifier = Modifier.size(19.dp))
            }
            Column {
                Text(title, style = MaterialTheme.typography.titleMedium)
                Text(
                    body,
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                )
            }
        }
    }
}

@Composable
fun ErrorState(message: String, modifier: Modifier = Modifier, onRetry: (() -> Unit)? = null) {
    ForumCard(modifier = modifier) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.error.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Outlined.CloudOff, contentDescription = null, tint = MaterialTheme.colorScheme.error, modifier = Modifier.size(19.dp))
            }
            Column(Modifier.weight(1f)) {
                Text("Could not reach the forum", style = MaterialTheme.typography.titleMedium)
                Text(
                    message,
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                )
            }
        }
        if (onRetry != null) {
            SecondaryButton(text = "Try again", onClick = onRetry, modifier = Modifier.padding(top = 12.dp))
        }
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Text(
        text = text,
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onSurface,
        textAlign = TextAlign.Center,
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .border(1.dp, ForumLine, RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 8.dp),
    )
}

/** "3m ago"-style relative time, matching the web's relativeTime(). */
fun relativeTime(iso: String?): String {
    if (iso.isNullOrBlank()) return ""
    return try {
        val then = Instant.parse(iso)
        val now = Instant.now()
        val minutes = ChronoUnit.MINUTES.between(then, now)
        when {
            minutes < 1 -> "just now"
            minutes < 60 -> "${minutes}m ago"
            minutes < 60 * 24 -> "${minutes / 60}h ago"
            minutes < 60 * 24 * 30 -> "${minutes / 60 / 24}d ago"
            minutes < 60 * 24 * 365 -> "${minutes / 60 / 24 / 30}mo ago"
            else -> "${minutes / 60 / 24 / 365}y ago"
        }
    } catch (_: Exception) {
        ""
    }
}

/** Category keys → display labels, matching PRODUCT_CATEGORY labels on the web. */
val CategoryLabels = mapOf(
    "web" to "Web app",
    "mobile" to "Mobile app",
    "desktop" to "Desktop app",
    "cli" to "CLI tool",
    "extension" to "Extension",
    "service" to "Service",
    "infra" to "Infrastructure",
    "experiment" to "Experiment",
)

fun categoryLabel(key: String): String = CategoryLabels[key] ?: key

/** Catalog row: initials tile, name, tagline, status. */
@Composable
fun ProductRow(product: Product, onClick: () -> Unit) {
    ForumCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            ProductInitials(product.name)
            Column(Modifier.weight(1f)) {
                Text(product.name, style = MaterialTheme.typography.titleMedium)
                Text(
                    product.tagline,
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                    maxLines = 1,
                )
            }
            StatusChip(product.status)
        }
        Row(
            Modifier.padding(top = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "${product.threads} asked · " +
                    (if (product.openQuestions > 0) "${product.openQuestions} open" else "all answered"),
                style = MaterialTheme.typography.bodySmall,
                color = ForumFaint,
            )
            Text(
                relativeTime(product.lastActivityAt ?: product.updatedAt),
                style = MaterialTheme.typography.bodySmall,
                color = ForumFaint,
            )
        }
    }
}

@Composable
fun ProductInitials(name: String) {
    val initials = name.split(Regex("\\s+")).take(2)
        .mapNotNull { it.firstOrNull()?.uppercase() }.joinToString("")
    Box(
        modifier = Modifier
            .size(40.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(ForumLine),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            initials,
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.secondary,
        )
    }
}

/** Question list row: title, meta line, counts. */
@Composable
fun QuestionRow(question: Question, onClick: () -> Unit) {
    ForumCard(onClick = onClick) {
        Text(question.title, style = MaterialTheme.typography.titleMedium)
        Row(
            Modifier.padding(top = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            StatusChip(question.status)
            if (question.pinned) {
                Text("pinned", style = MaterialTheme.typography.labelSmall, color = IonAccent)
            }
            if (question.locked) {
                Text("locked", style = MaterialTheme.typography.labelSmall, color = ForumFaint)
            }
            Text(
                question.authorName,
                style = MaterialTheme.typography.bodySmall,
                color = ForumMuted,
                maxLines = 1,
                modifier = Modifier.weight(1f, fill = false),
            )
        }
        Row(
            Modifier.padding(top = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("${question.replyCount} answers", style = MaterialTheme.typography.bodySmall, color = ForumFaint)
            Text("${question.votes} votes", style = MaterialTheme.typography.bodySmall, color = ForumFaint)
            Text(relativeTime(question.lastActivityAt), style = MaterialTheme.typography.bodySmall, color = ForumFaint)
        }
    }
}

@Composable
fun LoadingState(modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.fillMaxWidth().padding(vertical = 34.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(
            Modifier
                .size(30.dp)
                .clip(CircleShape)
                .border(2.dp, ForumLine, CircleShape)
                .border(2.dp, IonAccent, CircleShape),
        )
        Text("Loading the floor…", style = MaterialTheme.typography.bodySmall, color = ForumFaint)
    }
}
