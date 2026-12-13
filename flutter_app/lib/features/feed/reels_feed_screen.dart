import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:video_player/video_player.dart';

class ReelsFeedScreen extends ConsumerStatefulWidget {
  const ReelsFeedScreen({super.key});

  @override
  ConsumerState<ReelsFeedScreen> createState() => _ReelsFeedScreenState();
}

class _ReelsFeedScreenState extends ConsumerState<ReelsFeedScreen> {
  final PageController _pageController = PageController();
  String _feedTab = 'for_you';
  List<Map<String, dynamic>> _videos = [];
  bool _isMuted = false;

  @override
  void initState() {
    super.initState();
    _loadVideos();
  }

  Future<void> _loadVideos() async {
    final data = await Supabase.instance.client
        .from('videos')
        .select('*, users(username, avatar_url, is_verified)')
        .eq('status', 'published')
        .eq('visibility', 'public')
        .order('created_at', ascending: false)
        .limit(20);
    if (mounted) {
      setState(() => _videos = List<Map<String, dynamic>>.from(data));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        RefreshIndicator(
          onRefresh: _loadVideos,
          child: PageView.builder(
            controller: _pageController,
            scrollDirection: Axis.vertical,
            itemCount: _videos.length,
            itemBuilder: (context, index) {
              final video = _videos[index];
              return _ReelPlayerItem(
                video: video,
                isMuted: _isMuted,
                onToggleMute: () => setState(() => _isMuted = !_isMuted),
              );
            },
          ),
        ),
        SafeArea(
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _TabButton(
                label: 'Following',
                active: _feedTab == 'following',
                onTap: () => setState(() => _feedTab = 'following'),
              ),
              const SizedBox(width: 20),
              _TabButton(
                label: 'For You',
                active: _feedTab == 'for_you',
                onTap: () => setState(() => _feedTab = 'for_you'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _TabButton extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _TabButton({required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Text(
        label,
        style: TextStyle(
          color: active ? Colors.white : Colors.white60,
          fontWeight: active ? FontWeight.w700 : FontWeight.w500,
          fontSize: 16,
        ),
      ),
    );
  }
}

class _ReelPlayerItem extends StatefulWidget {
  final Map<String, dynamic> video;
  final bool isMuted;
  final VoidCallback onToggleMute;
  const _ReelPlayerItem({required this.video, required this.isMuted, required this.onToggleMute});

  @override
  State<_ReelPlayerItem> createState() => _ReelPlayerItemState();
}

class _ReelPlayerItemState extends State<_ReelPlayerItem> {
  late VideoPlayerController _controller;

  @override
  void initState() {
    super.initState();
    _controller = VideoPlayerController.networkUrl(Uri.parse(widget.video['video_url']))
      ..setLooping(true)
      ..setVolume(widget.isMuted ? 0 : 1)
      ..initialize().then((_) {
        if (mounted) {
          setState(() {});
          _controller.play();
        }
      });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => _controller.value.isPlaying ? _controller.pause() : _controller.play(),
      onDoubleTap: () {
        // Optimistic like RPC to Supabase
      },
      child: Container(
        color: Colors.black,
        child: _controller.value.isInitialized
            ? VideoPlayer(_controller)
            : const Center(child: CircularProgressIndicator(color: Colors.white)),
      ),
    );
  }
}
