import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../features/feed/reels_feed_screen.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/home',
    routes: [
      ShellRoute(
        builder: (context, state, child) => MainBottomNavShell(child: child),
        routes: [
          GoRoute(path: '/home', builder: (_, __) => const ReelsFeedScreen()),
          GoRoute(path: '/explore', builder: (_, __) => const Placeholder()),
          GoRoute(path: '/upload', builder: (_, __) => const Placeholder()),
          GoRoute(path: '/activity', builder: (_, __) => const Placeholder()),
          GoRoute(path: '/profile', builder: (_, __) => const Placeholder()),
        ],
      ),
    ],
  );
});

class MainBottomNavShell extends StatelessWidget {
  final Widget child;
  const MainBottomNavShell({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    final location = GoRouterState.of(context).uri.toString();
    final tabs = ['/home', '/explore', '/upload', '/activity', '/profile'];
    final currentIndex = tabs.indexWhere((t) => location.startsWith(t)).clamp(0, 4);

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: currentIndex,
        onDestinationSelected: (idx) => context.go(tabs[idx]),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.explore_outlined), selectedIcon: Icon(Icons.explore), label: 'Explore'),
          NavigationDestination(icon: Icon(Icons.add_box_outlined), selectedIcon: Icon(Icons.add_box), label: 'Upload'),
          NavigationDestination(icon: Icon(Icons.favorite_border), selectedIcon: Icon(Icons.favorite), label: 'Activity'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Profile'),
        ],
      ),
    );
  }
}
