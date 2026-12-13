import 'dart:io';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:video_compress/video_compress.dart';

class VideoUploadService {
  final SupabaseClient _supabase = Supabase.instance.client;

  Future<void> compressAndUploadReel({
    required File rawVideoFile,
    required String caption,
    required String soundName,
    required String visibility,
    required bool allowComments,
    required bool allowDownload,
    required void Function(double progress) onProgress,
  }) async {
    final userId = _supabase.auth.currentUser!.id;
    onProgress(0.15);

    // 1. Compress video to 720p H.264 before upload
    final MediaInfo? compressed = await VideoCompress.compressVideo(
      rawVideoFile.path,
      quality: VideoQuality.MediumQuality,
      deleteOrigin: false,
    );
    final File uploadFile = compressed?.file ?? rawVideoFile;
    onProgress(0.45);

    // 2. Generate thumbnail frame
    final File thumbFile = await VideoCompress.getFileThumbnail(uploadFile.path, quality: 75);
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final videoPath = '$userId/$timestamp.mp4';
    final thumbPath = '$userId/$timestamp.jpg';

    // 3. Upload to Supabase Storage
    await _supabase.storage.from('videos').upload(videoPath, uploadFile);
    onProgress(0.8);
    await _supabase.storage.from('thumbnails').upload(thumbPath, thumbFile);

    final videoUrl = _supabase.storage.from('videos').getPublicUrl(videoPath);
    final thumbUrl = _supabase.storage.from('thumbnails').getPublicUrl(thumbPath);

    // 4. Insert video record (triggers subscriber notifications)
    await _supabase.from('videos').insert({
      'user_id': userId,
      'video_url': videoUrl,
      'thumbnail_url': thumbUrl,
      'caption': caption,
      'sound_name': soundName,
      'visibility': visibility,
      'allow_comments': allowComments,
      'allow_download': allowDownload,
      'status': 'published',
    });
    onProgress(1.0);
  }
}
