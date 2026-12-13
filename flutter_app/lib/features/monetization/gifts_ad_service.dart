import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class GiftsAndAdService {
  final SupabaseClient _supabase = Supabase.instance.client;

  Future<void> sendVirtualGift({
    required String creatorId,
    required String giftId,
    required String videoId,
    required int coinCost,
    required double payoutInr,
  }) async {
    final senderId = _supabase.auth.currentUser!.id;
    await _supabase.from('transactions').insert({
      'sender_id': senderId,
      'recipient_id': creatorId,
      'gift_id': giftId,
      'video_id': videoId,
      'tx_type': 'gift_sent',
      'coins_amount': coinCost,
      'inr_amount': payoutInr,
      'status': 'completed',
    });
  }

  InterstitialAd? _interstitialAd;

  void loadFeedAd() {
    InterstitialAd.load(
      adUnitId: const String.fromEnvironment(
        'ADMOB_ANDROID_ID',
        defaultValue: 'ca-app-pub-3940256099942544/1033173712',
      ),
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) => _interstitialAd = ad,
        onAdFailedToLoad: (_) => _interstitialAd = null,
      ),
    );
  }

  void showFeedAdIfReady() {
    _interstitialAd?.show();
    _interstitialAd = null;
    loadFeedAd();
  }
}
