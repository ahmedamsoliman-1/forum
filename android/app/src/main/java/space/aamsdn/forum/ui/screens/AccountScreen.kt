package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.ProductInitials
import space.aamsdn.forum.ui.components.RoleBadge
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumMuted
import space.aamsdn.forum.ui.theme.IonAccent

@Composable
fun AccountScreen(
    navController: NavController,
    appViewModel: AppViewModel,
) {
    val user by appViewModel.user.collectAsStateWithLifecycle()

    Column(
        Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 18.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Eyebrow("forum one")
        Text("You", style = MaterialTheme.typography.displaySmall)

        if (user == null) {
            ForumCard(glow = true) {
                Eyebrow("guest mode")
                Text("Browsing as a guest", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 6.dp))
                Text(
                    "Sign in to vote, accept answers and post as yourself.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                    modifier = Modifier.padding(top = 4.dp),
                )
                Text(
                    "Sign in",
                    style = MaterialTheme.typography.labelLarge,
                    color = IonAccent,
                    modifier = Modifier
                        .padding(top = 14.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(IonAccent.copy(alpha = 0.16f))
                        .clickable { navController.navigate(Routes.SIGN_IN) }
                        .padding(horizontal = 16.dp, vertical = 9.dp),
                )
            }
        } else {
            ForumCard {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    ProductInitials(user!!.name, tileSize = 46)
                    Column(Modifier.weight(1f)) {
                        Text(user!!.name, style = MaterialTheme.typography.titleMedium)
                        Text(user!!.email, style = MaterialTheme.typography.bodySmall, color = ForumMuted)
                    }
                    RoleBadge(user!!.role)
                }
            }

            if (appViewModel.canModerate) {
                ForumCard(onClick = { navController.navigate(Routes.CONSOLE) }) {
                    Eyebrow("administration")
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(top = 6.dp),
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text("Open the console", style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Products, releases of questions — everything the web console does.",
                                style = MaterialTheme.typography.bodySmall,
                                color = ForumMuted,
                                modifier = Modifier.padding(top = 2.dp),
                            )
                        }
                        Icon(
                            Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                            contentDescription = null,
                            tint = ForumFaint,
                            modifier = Modifier.padding(start = 4.dp),
                        )
                    }
                }
            }

            ForumCard(onClick = { appViewModel.signOut { } }) {
                Text(
                    "Sign out",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.error,
                )
            }
        }

        Text(
            "Forum One — the front door to everything on aamsdn.space.",
            style = MaterialTheme.typography.bodySmall,
            color = ForumFaint,
            modifier = Modifier.padding(top = 8.dp, bottom = 24.dp),
        )
    }
}
