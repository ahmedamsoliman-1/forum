package space.aamsdn.forum.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * “Ion field” — the Forum One palette. Deep navy canvas, violet→cyan accents,
 * mono eyebrows. Dark is the native mode (like the web app).
 */

private val IonBackground = Color(0xFF060810)
private val IonSurface = Color(0xFF0C101C)
private val IonSurfaceHigh = Color(0xFF131928)
private val IonLine = Color(0xFF1E2740)
private val IonInk = Color(0xFFE9EDF6)
private val IonMuted = Color(0xFF9AA3B2)
private val IonFaint = Color(0xFF6B7280)

val IonAccent = Color(0xFF7C6CFF)
val IonAccent2 = Color(0xFF39D7F5)
val IonAccentInk = Color(0xFF0B0714)
val IonSuccess = Color(0xFF4ADE80)
val IonDanger = Color(0xFFF87171)
val IonWarning = Color(0xFFFBBF24)

private val IonColors = darkColorScheme(
    primary = IonAccent,
    onPrimary = IonAccentInk,
    secondary = IonAccent2,
    onSecondary = IonAccentInk,
    tertiary = IonAccent2,
    background = IonBackground,
    onBackground = IonInk,
    surface = IonSurface,
    onSurface = IonInk,
    surfaceVariant = IonSurfaceHigh,
    onSurfaceVariant = IonMuted,
    outline = IonLine,
    outlineVariant = IonLine,
    error = IonDanger,
    onError = IonAccentInk,
)

val ForumInk = IonInk
val ForumMuted = IonMuted
val ForumFaint = IonFaint
val ForumLine = IonLine
val ForumSurface = IonSurface
val ForumSurfaceHigh = IonSurfaceHigh
val ForumBackground = IonBackground

private val IonTypography = Typography(
    displaySmall = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 32.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.5).sp,
    ),
    headlineSmall = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 22.sp,
        lineHeight = 27.sp,
        letterSpacing = (-0.3).sp,
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 21.sp,
        letterSpacing = (-0.1).sp,
    ),
    titleSmall = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        lineHeight = 18.sp,
    ),
    bodyLarge = TextStyle(
        fontSize = 15.sp,
        lineHeight = 22.sp,
    ),
    bodyMedium = TextStyle(
        fontSize = 13.sp,
        lineHeight = 19.sp,
    ),
    bodySmall = TextStyle(
        fontSize = 11.5.sp,
        lineHeight = 16.sp,
    ),
    labelLarge = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        lineHeight = 18.sp,
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 15.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 9.5.sp,
        lineHeight = 13.sp,
        letterSpacing = 1.6.sp,
    ),
)

@Composable
fun ForumTheme(content: @Composable () -> Unit) {
    // Dark is native; the web app works the same way.
    isSystemInDarkTheme() // read once so follow-system stays possible later
    MaterialTheme(
        colorScheme = IonColors,
        typography = IonTypography,
        content = content,
    )
}
