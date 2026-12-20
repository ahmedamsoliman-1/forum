package space.aamsdn.forum.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * “Ion Field” — the Forum One palette, luminous edition.
 *
 * Deep navy canvas washed with violet→cyan light. Surfaces are translucent
 * glass over an ambient backdrop, never flat black. All ink on gradients is
 * white; secondary text is slate, never black.
 */

// ── canvas ──────────────────────────────────────────────────────────────────
val IonCanvas = Color(0xFF080C19)
val IonCanvasHigh = Color(0xFF0D1426)

// ── glass surfaces ──────────────────────────────────────────────────────────
val IonGlass = Color(0xFF131C33)
val IonGlassHigh = Color(0xFF1B2744)
val IonLine = Color(0xFF273455)
val IonLineSoft = Color(0xFF1E2A47)

// ── ink ─────────────────────────────────────────────────────────────────────
val IonInk = Color(0xFFF2F5FC)
val IonMuted = Color(0xFFAAB6CC)
val IonFaint = Color(0xFF7683A0)

// ── accents ─────────────────────────────────────────────────────────────────
val IonAccent = Color(0xFF8F7FFF)
val IonAccent2 = Color(0xFF4FE6FF)
val IonAccentInk = Color(0xFFFFFFFF) // white ink on gradients — always legible
val IonVioletDeep = Color(0xFF5B4FD6)
val IonSuccess = Color(0xFF5CE694)
val IonDanger = Color(0xFFFB7E8C)
val IonWarning = Color(0xFFFDCE5C)

// ── the signature brushes ───────────────────────────────────────────────────
val IonGradient = Brush.linearGradient(listOf(IonAccent, IonAccent2))
val IonGradientSoft = Brush.linearGradient(
    listOf(IonAccent.copy(alpha = 0.55f), IonAccent2.copy(alpha = 0.55f)),
)
val IonCardBorder = Brush.linearGradient(
    listOf(Color.White.copy(alpha = 0.16f), Color.White.copy(alpha = 0.03f)),
)
val IonGlowBrush = Brush.radialGradient(
    listOf(IonAccent.copy(alpha = 0.30f), Color.Transparent),
)

// Kept for compatibility with existing imports.
val ForumInk = IonInk
val ForumMuted = IonMuted
val ForumFaint = IonFaint
val ForumLine = IonLine
val ForumSurface = IonGlass
val ForumSurfaceHigh = IonGlassHigh
val ForumBackground = IonCanvas

/**
 * Every role is set explicitly — no Material baseline value can leak through
 * (that was the source of the stray black / grey text on dark backgrounds).
 */
private val IonColors = darkColorScheme(
    primary = IonAccent,
    onPrimary = IonAccentInk,
    primaryContainer = Color(0xFF332B66),
    onPrimaryContainer = Color(0xFFDDD6FF),
    inversePrimary = Color(0xFF7A68F0),
    secondary = IonAccent2,
    onSecondary = IonAccentInk,
    secondaryContainer = Color(0xFF0F3D50),
    onSecondaryContainer = Color(0xFFB9F1FF),
    tertiary = IonAccent2,
    onTertiary = IonAccentInk,
    tertiaryContainer = Color(0xFF0F3D50),
    onTertiaryContainer = Color(0xFFB9F1FF),
    background = IonCanvas,
    onBackground = IonInk,
    surface = IonGlass,
    onSurface = IonInk,
    surfaceVariant = IonGlassHigh,
    onSurfaceVariant = IonMuted,
    surfaceDim = Color(0xFF0A0F1F),
    surfaceBright = Color(0xFF2C3757),
    surfaceContainerLowest = Color(0xFF090D1B),
    surfaceContainerLow = Color(0xFF111A30),
    surfaceContainer = IonGlass,
    surfaceContainerHigh = IonGlassHigh,
    surfaceContainerHighest = Color(0xFF23304F),
    inverseSurface = Color(0xFFE8ECF6),
    inverseOnSurface = Color(0xFF151B2E),
    outline = IonLine,
    outlineVariant = IonLineSoft,
    error = IonDanger,
    onError = Color(0xFF2A0B12),
    errorContainer = Color(0xFF4A2129),
    onErrorContainer = Color(0xFFFFD4DB),
    surfaceTint = IonAccent,
    scrim = Color(0xFF05070E),
)

private val IonTypography = Typography(
    displaySmall = TextStyle(
        fontWeight = FontWeight.ExtraBold,
        fontSize = 33.sp,
        lineHeight = 38.sp,
        letterSpacing = (-0.75).sp,
    ),
    headlineMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 31.sp,
        letterSpacing = (-0.4).sp,
    ),
    headlineSmall = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 22.sp,
        lineHeight = 27.sp,
        letterSpacing = (-0.35).sp,
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        letterSpacing = (-0.2).sp,
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.5.sp,
        lineHeight = 21.sp,
        letterSpacing = (-0.15).sp,
    ),
    titleSmall = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        lineHeight = 18.sp,
    ),
    bodyLarge = TextStyle(
        fontSize = 15.sp,
        lineHeight = 23.sp,
    ),
    bodyMedium = TextStyle(
        fontSize = 13.5.sp,
        lineHeight = 20.sp,
    ),
    bodySmall = TextStyle(
        fontSize = 12.sp,
        lineHeight = 17.sp,
    ),
    labelLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.5.sp,
        lineHeight = 18.sp,
        letterSpacing = 0.1.sp,
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 11.5.sp,
        lineHeight = 16.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 9.5.sp,
        lineHeight = 13.sp,
        letterSpacing = 1.6.sp,
    ),
)

/** Violet→cyan display text — the wordmark treatment. */
fun ionTextBrush() = IonGradient

@Composable
fun ForumTheme(content: @Composable () -> Unit) {
    // Dark is native; the web app works the same way.
    MaterialTheme(
        colorScheme = IonColors,
        typography = IonTypography,
        content = content,
    )
}
