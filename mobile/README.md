# TrackProgressly Android App

Native React Native (Expo SDK 58) Android application for TrackProgressly, sharing the existing Clerk authentication, Supabase database, and YouTube import backend.

## Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `EXPO_PUBLIC_API_BASE_URL`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development:
   ```bash
   npx expo start --android
   ```

## Building APK & Production AAB

- **Testing APK (Preview):**
  ```bash
  npx eas-cli build --platform android --profile preview
  ```
- **Production AAB (Google Play Store):**
  ```bash
  npx eas-cli build --platform android --profile production
  ```
