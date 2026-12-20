package space.aamsdn.forum.ui.components

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Forum
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import space.aamsdn.forum.data.remote.dto.Product
import space.aamsdn.forum.data.remote.dto.Question
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted
import space.aamsdn.forum.ui.theme.IonAccent
import space.aamsdn.forum.ui.theme.IonAccent2
import space.aamsdn.forum.ui.theme.IonCanvas
import space.aamsdn.forum.ui.theme.IonCanvasHigh
import space.aamsdn.forum.ui.theme.IonCardBorder
import space.aamsdn.forum.ui.theme.IonGradient
import space.aamsdn.forum.ui.theme.IonGradientSoft
import space.aamsdn.forum.ui.theme.IonSuccess
import java.time.Instant
import java.time.temporal.ChronoUnit

/* ───────────────────────────── ambient backdrop ───────────────────────────── */

/**
 * The canvas behind every screen: layered navy gradient, two ion glows that
 * drift slowly, and a faint grid — the mobile echo of the web's ion-grid.
 */
@Composable
fun IonBackdrop(modifier: Modifier = Modifier) {
    val transition = rememberInfiniteTransition(label = "ion-drift")
    val drift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 24_000),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "ion-drift-value",
    )

    Box(
        modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(IonCanvasHigh, IonCanvas, Color(0xFF070A15)),
                ),
            ),
    ) {
        // violet glow, top-left, drifting
        Box(
            Modifier
                .offset(x = (-190 + 26 * drift).dp, y = (-170 - 20 * drift).dp)
                .size(560.dp)
                .background(
                    Brush.radialGradient(
                        listOf(Color(0xFF6C5CFF).copy(alpha = 0.20f), Color.Transparent),
                    ),
                ),
        )
        // cyan glow, bottom-right, counter-drifting
        Box(
            Modifier
                .align(Alignment.BottomEnd)
                .offset(x = (60 - 34 * drift).dp, y = (-40 + 24 * drift).dp)
                .size(620.dp)
                .background(
                    Brush.radialGradient(
                        listOf(Color(0xFF2FD8F5).copy(alpha = 0.13f), Color.Transparent),
                    ),
                ),
        )
        // faint grid
        val lineColor = Color.White.copy(alpha = 0.022f)
        Canvas(Modifier.fillMaxSize()) {
            val step = 58.dp.toPx()
            var x = 0f
            while (x < size.width) {
                drawLine(lineColor, Offset(x, 0f), Offset(x, size.height), strokeWidth = 1f)
                x += step
            }
            var y = 0f
            while (y < size.height) {
                drawLine(lineColor, Offset(0f, y), Offset(size.width, y), strokeWidth = 1f)
                y += step
            }
        }
    }
}

/* ─────────────────────────────── interaction ──────────────────────────────── */

/** Press-scale micro-interaction for anything tappable. */
fun Modifier.pressScale(pressedScale: Float = 0.965f): Modifier = composed {
    var pressed by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (pressed) pressedScale else 1f,
        animationSpec = spring(stiffness = 600f),
        label = "press-scale",
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .pointerInput(Unit) {
            awaitEachGesture {
                awaitFirstDown(requireUnconsumed = false)
                pressed = true
                waitForUpOrCancellation()
                pressed = false
            }
        }
}

/* ──────────────────────────────── surfaces ────────────────────────────────── */

/**
 * Glass card: translucent navy over the ambient backdrop, gradient hairline
 * border, 20dp corners. The building block of the whole app.
 */
@Composable
fun ForumCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    glow: Boolean = false,
    content: @Composable () -> Unit,
) {
    val shape = RoundedCornerShape(20.dp)
    val fill = if (glow) IonAccent2.copy(alpha = 0.05f) else Color.White.copy(alpha = 0.045f)
    val border = if (glow) IonGradientSoft else IonCardBorder
    val base = Modifier
        .fillMaxWidth()
        .clip(shape)
        .background(fill, shape)
        .border(1.dp, border, shape)
    val withClick = if (onClick != null) {
        base.pressScale().clickable(onClick = onClick)
    } else {
        base
    }
    Column(withClick.then(modifier).padding(16.dp)) { content() }
}

/** Mono uppercase section label, tinted cyan like the web eyebrows. */
@Composable
fun Eyebrow(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text.uppercase(),
        style = MaterialTheme.typography.labelSmall,
        color = IonAccent2.copy(alpha = 0.82f),
        modifier = modifier,
    )
}

/** Violet→cyan display text. */
@Composable
fun GradientText(
    text: String,
    style: TextStyle,
    modifier: Modifier = Modifier,
) {
    Text(
        text = text,
        style = style.copy(brush = IonGradient),
        modifier = modifier,
    )
}

/* ──────────────────────────────── chips ───────────────────────────────────── */

@Composable
fun StatusChip(status: String, modifier: Modifier = Modifier) {
    val (color, label) = when (status) {
        "live" -> IonSuccess to "live"
        "beta" -> IonAccent2 to "beta"
        "building" -> Color(0xFFFDCE5C) to "building"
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
            .background(color.copy(alpha = 0.13f), RoundedCornerShape(999.dp))
            .border(1.dp, color.copy(alpha = 0.35f), RoundedCornerShape(999.dp))
            .padding(horizontal = 9.dp, vertical = 3.dp),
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
            .padding(horizontal = 9.dp, vertical = 3.dp),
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
            .background(Color.White.copy(alpha = 0.055f), RoundedCornerShape(999.dp))
            .border(1.dp, Color.White.copy(alpha = 0.07f), RoundedCornerShape(999.dp))
            .padding(horizontal = 9.dp, vertical = 3.dp),
    )
}

/** Selectable pill — active state gets the ion treatment. */
@Composable
fun SelectChip(label: String, active: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(999.dp)
    Text(
        text = label,
        style = MaterialTheme.typography.labelMedium,
        color = if (active) Color.White else ForumMuted,
        modifier = modifier
            .clip(shape)
            .pressScale(0.94f)
            .background(
                if (active) IonAccent.copy(alpha = 0.24f) else Color.White.copy(alpha = 0.05f),
                shape,
            )
            .border(
                1.dp,
                if (active) IonAccent.copy(alpha = 0.65f) else ForumLine.copy(alpha = 0.6f),
                shape,
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 7.dp),
    )
}

/* ──────────────────────────────── buttons ─────────────────────────────────── */

/** The signature CTA: gradient fill, white semibold text, press-scale. */
@Composable
fun GradientButton(
    text: String,
    busy: Boolean = false,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val shape = RoundedCornerShape(14.dp)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(50.dp)
            .pressScale(0.97f)
            .clip(shape)
            .background(IonGradient, shape)
            .clickable(enabled = !busy, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        if (busy) {
            CircularProgressIndicator(
                color = Color.White,
                strokeWidth = 2.dp,
                modifier = Modifier.size(18.dp),
            )
        } else {
            Text(
                text,
                style = MaterialTheme.typography.labelLarge,
                color = Color.White,
            )
        }
    }
}

/** Quiet secondary action: translucent glass pill. */
@Composable
fun GhostButton(
    text: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val shape = RoundedCornerShape(14.dp)
    Text(
        text = text,
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onSurface,
        textAlign = TextAlign.Center,
        modifier = modifier
            .clip(shape)
            .pressScale(0.97f)
            .background(Color.White.copy(alpha = 0.06f), shape)
            .border(1.dp, ForumLine, shape)
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 11.dp),
    )
}

/* ──────────────────────────────── inputs ──────────────────────────────────── */

/**
 * Filled glass field — the modern replacement for outlined inputs.
 * Translucent container, soft border, cyan focus ring.
 */
@Composable
fun IonTextField(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    placeholder: String? = null,
    singleLine: Boolean = false,
    minLines: Int = 1,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    visualTransformation: VisualTransformation = VisualTransformation.None,
) {
    val interaction = remember { MutableInteractionSource() }
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier,
        label = label?.let { { Text(it) } },
        placeholder = placeholder?.let {
            { Text(it, style = MaterialTheme.typography.bodyMedium, color = ForumFaint) }
        },
        singleLine = singleLine,
        minLines = minLines,
        keyboardOptions = keyboardOptions,
        visualTransformation = visualTransformation,
        shape = RoundedCornerShape(14.dp),
        interactionSource = interaction,
        colors = OutlinedTextFieldDefaults.colors(
            focusedTextColor = MaterialTheme.colorScheme.onSurface,
            unfocusedTextColor = MaterialTheme.colorScheme.onSurface,
            focusedBorderColor = IonAccent2.copy(alpha = 0.55f),
            unfocusedBorderColor = ForumLine,
            focusedContainerColor = Color.White.copy(alpha = 0.055f),
            unfocusedContainerColor = Color.White.copy(alpha = 0.045f),
            focusedLabelColor = IonAccent2,
            unfocusedLabelColor = ForumMuted,
            cursorColor = IonAccent2,
            focusedPlaceholderColor = ForumFaint,
            unfocusedPlaceholderColor = ForumFaint,
        ),
    )
}

/* ──────────────────────────────── vote pill ───────────────────────────────── */

/** Compact upvote pill; glows in the accent when active. */
@Composable
fun VoteControl(
    votes: Int,
    viewerVote: Int,
    enabled: Boolean,
    onVote: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val active = viewerVote != 0
    val tint = if (viewerVote > 0) IonAccent else IonAccent2
    val shape = RoundedCornerShape(14.dp)
    Column(
        modifier = modifier
            .clip(shape)
            .pressScale(0.92f)
            .background(
                if (active) tint.copy(alpha = 0.16f) else Color.White.copy(alpha = 0.05f),
                shape,
            )
            .border(
                1.dp,
                if (active) tint.copy(alpha = 0.6f) else ForumLine.copy(alpha = 0.7f),
                shape,
            )
            .clickable(enabled = enabled) { onVote(if (viewerVote == 1) -1 else 1) }
            .padding(horizontal = 10.dp, vertical = 9.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Icon(
            imageVector = Icons.Filled.ArrowUpward,
            contentDescription = if (viewerVote == 1) "Withdraw vote" else "Upvote",
            tint = if (active) tint else ForumMuted,
            modifier = Modifier.size(15.dp),
        )
        Text(
            text = votes.toString(),
            style = MaterialTheme.typography.labelMedium,
            color = if (active) tint else MaterialTheme.colorScheme.onSurface,
        )
    }
}

/* ──────────────────────────────── states ──────────────────────────────────── */

@Composable
fun EmptyState(title: String, body: String, modifier: Modifier = Modifier) {
    ForumCard(modifier = modifier) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            IonIconDisc(Icons.Outlined.Forum, tint = IonAccent)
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
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            IonIconDisc(Icons.Outlined.CloudOff, tint = MaterialTheme.colorScheme.error)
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
            GhostButton(text = "Try again", onClick = onRetry, modifier = Modifier.padding(top = 12.dp))
        }
    }
}

/** Rounded gradient disc for icon accents. */
@Composable
fun IonIconDisc(
    icon: ImageVector,
    tint: Color,
    modifier: Modifier = Modifier,
    discSize: Int = 38,
) {
    Box(
        modifier
            .size(discSize.dp)
            .clip(CircleShape)
            .background(
                Brush.linearGradient(
                    listOf(tint.copy(alpha = 0.20f), tint.copy(alpha = 0.06f)),
                ),
                CircleShape,
            )
            .border(1.dp, tint.copy(alpha = 0.30f), CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            icon,
            contentDescription = null,
            tint = tint,
            modifier = Modifier.size((discSize * 0.48).dp),
        )
    }
}

/** Three pulsing dots — the futuristic loader. */
@Composable
fun LoadingState(modifier: Modifier = Modifier) {
    val transition = rememberInfiniteTransition(label = "loader")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = 3f,
        animationSpec = infiniteRepeatable(tween(durationMillis = 900)),
        label = "loader-phase",
    )
    Column(
        modifier = modifier.fillMaxWidth().padding(vertical = 36.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            repeat(3) { index ->
                val d = ((phase - index + 3f) % 3f)
                val alpha = (1f - (d / 1.6f)).coerceIn(0.25f, 1f)
                Box(
                    Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(
                            if (index % 2 == 0) IonAccent.copy(alpha = alpha) else IonAccent2.copy(alpha = alpha),
                        ),
                )
            }
        }
        Text(
            "Loading the floor…",
            style = MaterialTheme.typography.bodySmall,
            color = ForumFaint,
        )
    }
}

/* ──────────────────────────────── helpers ─────────────────────────────────── */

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

/* ──────────────────────────────── rows ────────────────────────────────────── */

@Composable
private fun Dot() {
    Box(
        Modifier
            .size(2.5.dp)
            .clip(CircleShape)
            .background(ForumFaint.copy(alpha = 0.6f)),
    )
}

/** Catalog row: gradient initials tile, name, tagline, status, meta. */
@Composable
fun ProductRow(product: Product, onClick: () -> Unit) {
    ForumCard(onClick = onClick) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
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
            Modifier.padding(top = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "${product.threads} asked",
                style = MaterialTheme.typography.bodySmall,
                color = ForumFaint,
            )
            Dot()
            Text(
                if (product.openQuestions > 0) "${product.openQuestions} open" else "all answered",
                style = MaterialTheme.typography.bodySmall,
                color = ForumFaint,
            )
            Spacer(Modifier.weight(1f))
            Text(
                relativeTime(product.lastActivityAt ?: product.updatedAt),
                style = MaterialTheme.typography.bodySmall,
                color = ForumFaint,
            )
        }
    }
}

/** Gradient-washed initials tile. */
@Composable
fun ProductInitials(name: String, tileSize: Int = 42) {
    val initials = name.split(Regex("\\s+")).take(2)
        .mapNotNull { it.firstOrNull()?.uppercase() }.joinToString("")
    val shape = RoundedCornerShape(13.dp)
    Box(
        modifier = Modifier
            .size(tileSize.dp)
            .clip(shape)
            .background(
                Brush.linearGradient(
                    listOf(IonAccent.copy(alpha = 0.22f), IonAccent2.copy(alpha = 0.16f)),
                ),
            )
            .border(1.dp, IonAccent2.copy(alpha = 0.25f), shape),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            initials,
            style = MaterialTheme.typography.labelLarge,
            color = IonAccent2,
        )
    }
}

/** Question list row: title, meta line, counts. */
@Composable
fun QuestionRow(question: Question, onClick: () -> Unit) {
    ForumCard(onClick = onClick) {
        Text(question.title, style = MaterialTheme.typography.titleMedium)
        Row(
            Modifier.padding(top = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(7.dp),
        ) {
            StatusChip(question.status)
            if (question.pinned) {
                Text("pinned", style = MaterialTheme.typography.labelSmall, color = IonAccent)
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
            Modifier.padding(top = 9.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("${question.replyCount} answers", style = MaterialTheme.typography.bodySmall, color = ForumFaint)
            Dot()
            Text("${question.votes} votes", style = MaterialTheme.typography.bodySmall, color = ForumFaint)
            Dot()
            Text(relativeTime(question.lastActivityAt), style = MaterialTheme.typography.bodySmall, color = ForumFaint)
        }
    }
}
