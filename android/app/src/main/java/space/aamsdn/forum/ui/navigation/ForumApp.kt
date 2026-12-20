package space.aamsdn.forum.ui.navigation

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material.icons.outlined.Apps
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.QuestionAnswer
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import space.aamsdn.forum.ui.AppViewModel
import space.aamsdn.forum.ui.components.IonBackdrop
import space.aamsdn.forum.ui.components.pressScale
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
import space.aamsdn.forum.ui.screens.TriageScreen
import space.aamsdn.forum.ui.theme.ForumFaint
import space.aamsdn.forum.ui.theme.IonAccent
import space.aamsdn.forum.ui.theme.IonAccent2
import space.aamsdn.forum.ui.theme.IonGradient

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
        // The ambient ion-field canvas under everything.
        IonBackdrop()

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
            composable(Routes.CONSOLE_QUESTIONS) { TriageScreen(navController, appViewModel) }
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

        // Gradient Ask button, floating above the dock — the Ion signature.
        AnimatedVisibility(
            visible = showBars,
            enter = slideInVertically { it * 2 } + fadeIn(),
            exit = slideOutVertically { it * 2 } + fadeOut(),
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .offset(y = (-86).dp),
        ) {
            Box(
                modifier = Modifier
                    .shadow(20.dp, CircleShape, spotColor = IonAccent.copy(alpha = 0.65f))
                    .size(58.dp)
                    .pressScale(0.9f)
                    .clip(CircleShape)
                    .background(IonGradient)
                    .clickable { navController.navigate(Routes.ask(null)) },
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.Add,
                    contentDescription = "Ask a question",
                    tint = Color.White,
                    modifier = Modifier.size(26.dp),
                )
            }
        }

        // The floating glass dock.
        AnimatedVisibility(
            visible = showBars,
            enter = slideInVertically { it } + fadeIn(),
            exit = slideOutVertically { it } + fadeOut(),
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            FloatingDock(tabs = topLevel, currentRoute = currentRoute) { route ->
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
private fun FloatingDock(
    tabs: List<Tab>,
    currentRoute: String?,
    onSelect: (String) -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 16.dp, vertical = 10.dp),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .shadow(24.dp, RoundedCornerShape(26.dp), spotColor = Color(0xFF04060E))
                .clip(RoundedCornerShape(26.dp))
                .background(Color(0xFF101A31).copy(alpha = 0.88f), RoundedCornerShape(26.dp))
                .border(
                    1.dp,
                    Brush.verticalGradient(
                        listOf(Color.White.copy(alpha = 0.16f), Color.White.copy(alpha = 0.04f)),
                    ),
                    RoundedCornerShape(26.dp),
                )
                .padding(horizontal = 10.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            tabs.forEach { tab ->
                val active = currentRoute == tab.route
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .pressScale(0.92f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(
                            if (active) IonAccent.copy(alpha = 0.18f) else Color.Transparent,
                            RoundedCornerShape(18.dp),
                        )
                        .clickable { onSelect(tab.route) }
                        .padding(vertical = 7.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(2.dp),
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
                        color = if (active) Color(0xFFE9F6FF) else ForumFaint,
                    )
                }
            }
        }
    }
}
