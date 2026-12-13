import 'package:google_sign_in/google_sign_in.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class AuthService {
  final SupabaseClient _supabase = Supabase.instance.client;

  Future<AuthResponse> signUpWithEmail({
    required String email,
    required String password,
    required String username,
    required String fullName,
    required bool ageConfirmed,
    required List<String> interests,
  }) async {
    if (!ageConfirmed) {
      throw Exception('Age confirmation (18+) is required.');
    }
    final res = await _supabase.auth.signUp(email: email, password: password);
    if (res.user != null) {
      await _supabase.from('users').insert({
        'id': res.user!.id,
        'username': username.toLowerCase().trim(),
        'full_name': fullName,
        'email': email,
        'age_confirmed': ageConfirmed,
        'interests': interests,
      });
    }
    return res;
  }

  Future<void> sendPhoneOtp(String phone) async {
    await _supabase.auth.signInWithOtp(phone: phone);
  }

  Future<AuthResponse> verifyPhoneOtp(String phone, String token) async {
    return _supabase.auth.verifyOTP(phone: phone, token: token, type: OtpType.sms);
  }

  Future<AuthResponse> signInWithGoogle() async {
    final googleUser = await GoogleSignIn().signIn();
    final googleAuth = await googleUser?.authentication;
    if (googleAuth?.idToken == null) {
      throw Exception('Google sign-in aborted.');
    }
    return _supabase.auth.signInWithIdToken(
      provider: OAuthProvider.google,
      idToken: googleAuth!.idToken!,
      accessToken: googleAuth.accessToken,
    );
  }

  Future<bool> isUsernameAvailable(String username) async {
    final row = await _supabase
        .from('users')
        .select('id')
        .eq('username', username.toLowerCase().trim())
        .maybeSingle();
    return row == null;
  }
}
