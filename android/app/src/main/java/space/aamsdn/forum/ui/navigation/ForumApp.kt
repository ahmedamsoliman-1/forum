package space.aamsdn.forum.ui.navigation

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.QuestionAnswer
import androidx.compose.material.icons.outlined.Apps
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import androidx.navigation.NavType
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.screens.AccountScreen
import space.aamsdn.forum.ui.screens.AskScreen
import space.aamsdn.forum.ui.screens.ConsoleScreen
import space.aamsdn.forum.ui.screens.HomeScreen
import space.aamsdn.forum.ui.screens.ProductEditorScreen
import space.aamsdn.forum.ui.screens.ProductScreen
import space.aamsdn.forum.ui.screens.ProductsScreen
import space.aamsdn.forum.ui.screens.QuestionsScreen
import space.aamsdn.forum.ui.screens.SignInScreen
import space.aamsdn.forum.ui.screens.ThreadScreen
import space.aamsdn.forum.ui.components.IonGradient
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.ForumLine
import space.aamsdn.forum.ui.theme.IonAccent
import space.aamsdn.forum.ui.theme.IonAccent2

object Routes {
    const val HOME = "home"
    const val PRODUCTS = "products"
    const val QUESTIONS = "questions"
    const val ACCOUNT = "account"
    const val SIGN_IN = "signin"
    const val CONSOLE = "console"
    const val CONSOLE_QUESTIONS = "console/questions"
    const val CONSOLE_PRODUCT_NEW = "console/products/new"
    fun product(slug: String) = "product/$slug"
    fun thread(id: String) = "thread/$id"
    fun editProduct(idOrSlug: String) = "console/products/$idOrSlug"
    fun ask(product: String?) = if (product.isNullOrBlank()) "ask" else "ask?product=$product"
}

private data class Tab(
    val route: String,
    val label: String,
    val icon: ImageVector,
)

@Composable
fun ForumApp(appViewModel: AppViewModel = hiltViewModel()) {
    val navController = rememberNavController()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route

    val topLevel = listOf(
        Tab(Routes.HOME, "Home", Icons.Outlined.Home),
        Tab(Routes.PRODUCTS, "Products", Icons.Outlined.Apps),
        Tab(Routes.QUESTIONS, "Questions", Icons.Outlined.QuestionAnswer),
        Tab(Routes.ACCOUNT, "You", Icons.Outlined.Person),
    )
    val showBars = currentRoute in topLevel.map { it.route }

    Box(Modifier.fillMaxSize()) {
        NavHost(
            navController = navController,
            startDestination = Routes.HOME,
            modifier = Modifier.fillMaxSize(),
        ) {
            composable(Routes.HOME) { HomeScreen(navController, appViewModel) }
            composable(Routes.PRODUCTS) { ProductsScreen(navController) }
            composable(Routes.QUESTIONS) { QuestionsScreen(navController, appViewModel) }
            composable(Routes.ACCOUNT) { AccountScreen(navController, appViewModel) }
            composable(Routes.SIGN_IN) { SignInScreen(navController, appViewModel) }
            composable(Routes.CONSOLE) { ConsoleScreen(navController, appViewModel) }
            composable(Routes.CONSOLE_QUESTIONS) { space.aamsdn.forum.ui.screens.TriageScreen(navController, appViewModel) }
            composable(Routes.CONSOLE_PRODUCT_NEW) { ProductEditorScreen(navController, null) }
            composable(
                route = "product/{slug}",
                arguments = listOf(navArgument("slug") { type = NavType.StringType }),
            ) { entry ->
                ProductScreen(navController, entry.arguments?.getString("slug").orEmpty())
            }
            composable(
                route = "thread/{id}",
                arguments = listOf(navArgument("id") { type = NavType.StringType }),
            ) { entry ->
                ThreadScreen(navController, appViewModel, entry.arguments?.getString("id").orEmpty())
            }
            composable(
                route = "ask?product={product}",
                arguments = listOf(navArgument("product") {
                    type = NavType.StringType
                    nullable = true
                    defaultValue = null
                }),
            ) { entry ->
                AskScreen(navController, appViewModel, entry.arguments?.getString("product"))
            }
            composable(
                route = "console/products/{idOrSlug}",
                arguments = listOf(navArgument("idOrSlug") { type = NavType.StringType }),
            ) { entry ->
                ProductEditorScreen(navController, entry.arguments?.getString("idOrSlug"))
            }
        }

        // Gradient Ask button, docked above the bottom bar — the Ion signature.
        AnimatedVisibility(
            visible = showBars,
            enter = slideInVertically { it * 2 },
            exit = slideOutVertically { it * 2 },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .offset(y = (-72).dp),
        ) {
            Box(
                modifier = Modifier
                    .shadow(14.dp, CircleShape, spotColor = IonAccent.copy(alpha = 0.55f))
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(IonGradient)
                    .clickable { navController.navigate(Routes.ask(null)) },
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Filled.Add, contentDescription = "Ask a question", tint = MaterialTheme.colorScheme.onPrimary)
            }
        }

        AnimatedVisibility(
            visible = showBars,
            enter = slideInVertically { it },
            exit = slideOutVertically { it },
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            NavigationBar(bottom = true, tabs = topLevel, currentRoute = currentRoute) { route ->
                navController.navigate(route) {
                    popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                    launchSingleTop = true
                    restoreState = true
                }
            }
        }
    }
}

@Composable
private fun NavigationBar(
    bottom: Boolean,
    tabs: List<Tab>,
    currentRoute: String?,
    onSelect: (String) -> Unit,
) {
    Column(
        Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.97f))
    ) {
        Box(Modifier.fillMaxWidth().height(1.dp).background(ForumLine))
        Row(
            Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            tabs.forEach { tab ->
                val active = currentRoute == tab.route
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .clickable { onSelect(tab.route) }
                        .padding(vertical = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Icon(
                        imageVector = tab.icon,
                        contentDescription = tab.label,
                        tint = if (active) IonAccent2 else ForumFaint,
                        modifier = Modifier.size(21.dp),
                    )
                    Text(
                        text = tab.label,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (active) MaterialTheme.colorScheme.onSurface else ForumFaint,
                    )
                }
            }
        }
    }
}
