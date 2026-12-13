import 'package:supabase_flutter/supabase_flutter.dart';

class RealtimeChatService {
  final SupabaseClient _supabase = Supabase.instance.client;

  Stream<List<Map<String, dynamic>>> streamMessages(String chatId) {
    return _supabase
        .from('messages')
        .stream(primaryKey: ['id'])
        .eq('chat_id', chatId)
        .order('created_at', ascending: true);
  }

  Future<void> sendMessage({
    required String chatId,
    required String body,
    String messageType = 'text',
    String? mediaUrl,
  }) async {
    final senderId = _supabase.auth.currentUser!.id;
    await _supabase.from('messages').insert({
      'chat_id': chatId,
      'sender_id': senderId,
      'message_type': messageType,
      'body': body,
      'media_url': mediaUrl,
    });
    await _supabase.from('chats').update({
      'last_message_text': body.isNotEmpty ? body : '[$messageType]',
      'last_message_at': DateTime.now().toIso8601String(),
    }).eq('id', chatId);
  }
}
