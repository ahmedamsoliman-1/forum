package space.aamsdn.forum.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.Eyebrow
import space.aamsdn.forum.ui.components.ForumCard
import space.aamsdn.forum.ui.components.RoleBadge
import space.aamsdn.forum.ui.navigation.Routes
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.ForumMuted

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
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("You", style = MaterialTheme.typography.displaySmall, modifier = Modifier.padding(top = 14.dp))

        if (user == null) {
            ForumCard {
                Text("Browsing as a guest", style = MaterialTheme.typography.titleMedium)
                Text(
                    "Sign in to vote, accept answers and post as yourself.",
                    style = MaterialTheme.typography.bodySmall,
                    color = ForumMuted,
                    modifier = Modifier.padding(top = 4.dp),
                )
                Text(
                    "Sign in",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .padding(top = 12.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f))
                        .clickable { navController.navigate(Routes.SIGN_IN) }
                        .padding(horizontal = 14.dp, vertical = 8.dp),
                )
            }
        } else {
            ForumCard {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Box(
                        Modifier
                            .size(46.dp)
                            .clip(CircleShape)
                            .background(ForumLine),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            user!!.name.trim().split(Regex("\\s+")).take(2)
                                .mapNotNull { it.firstOrNull()?.uppercase() }.joinToString(""),
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.secondary,
                        )
                    }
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
                    Text("Open the console", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 6.dp))
                    Text(
                        "Products, releases of questions — everything the web console does.",
                        style = MaterialTheme.typography.bodySmall,
                        color = ForumMuted,
                        modifier = Modifier.padding(top = 2.dp),
                    )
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
            modifier = Modifier.padding(top = 8.dp),
        )
    }
}
