# ZestReel — Production Setup, API Keys & Android APK Build Guide

## 1. Architecture Summary
- **Mobile App**: Flutter (Clean Architecture + Riverpod + GoRouter) located in `/flutter_app`
- **Backend**: Supabase (Auth, PostgreSQL + RLS, Storage Buckets, Realtime Chat) + Firebase Cloud Messaging (FCM Push Notifications)
- **Web Admin Panel & Interactive Prototype**: React 19 + TypeScript + Tailwind CSS v4 in `/src`

---

## 2. Step-by-Step Supabase & Firebase Setup

1. **Create Supabase Project**:
   - Open Supabase Dashboard and create a new project.
   - Open the **SQL Editor** and run `/supabase/schema.sql`, followed by `/supabase/seed.sql`.
   - Under **Storage**, create three public/signed buckets: `videos`, `thumbnails`, `stories`, and `chat-media`.
   - Enable **Auth Providers**: Email/Password, Phone OTP (Twilio/MessageBird), and Google OAuth.
   - Enable **Realtime** on `public.messages` and `public.notifications`.

2. **Configure Firebase (for FCM Push Notifications)**:
   - Create a Firebase project and register Android package `com.zestreel.app`.
   - Download `google-services.json` and place it in `/flutter_app/android/app/google-services.json`.

3. **Add Environment Variables**:
   Run Flutter with `--dart-define`:
   ```bash
   flutter run \
     --dart-define=SUPABASE_URL=https://YOUR_PROJECT.supabase.co \
     --dart-define=SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY \
     --dart-define=ADMOB_ANDROID_ID=ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY
   ```

---

## 3. Android Release Signing & APK Build Commands

1. **Generate Release Keystore**:
   ```bash
   keytool -genkey -v -keystore ~/zestreel-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias zestreel
   ```

2. **Create `/flutter_app/android/key.properties`**:
   ```properties
   storePassword=YOUR_STORE_PASSWORD
   keyPassword=YOUR_KEY_PASSWORD
   keyAlias=zestreel
   storeFile=/Users/you/zestreel-release.jks
   ```

3. **Build Production APK & App Bundle**:
   ```bash
   cd flutter_app
   flutter pub get
   flutter analyze
   flutter build apk --release \
     --dart-define=SUPABASE_URL=https://YOUR_PROJECT.supabase.co \
     --dart-define=SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
   Output APK: `flutter_app/build/app/outputs/flutter-apk/app-release.apk`

---

## 4. Delivery Checklist: Ready vs. Needs Your Keys

### Ready Out-of-the-Box
- Interactive Web Prototype covering all 16 features (English + Hindi, Light + Dark mode)
- React Web Admin Panel (Stats, User Ban/Verify, Video Moderation, Reports Queue, Announcements, Hashtags & Gifts)
- Complete 18-table PostgreSQL schema + RLS policies (`/supabase/schema.sql`)
- Flutter Clean Architecture project structure, Riverpod providers, Router, Video Upload/Compression, Realtime Chat, Live Streaming, and AdMob integration (`/flutter_app/`)

### Requires Your Credentials
- `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- `google-services.json` for Firebase Cloud Messaging push delivery
- Google OAuth Web/Android Client ID (for Google Sign-In)
- LiveKit / Agora App ID (for production low-latency RTMP/WebRTC live video broadcast)
- Google AdMob Production Unit IDs (test IDs are wired by default)
