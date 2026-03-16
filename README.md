# FBLA Connect

Expo Router + NativeWind app with Clerk authentication and a clean single-screen onboarding flow.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add your keys to `.env`:

```bash
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

3. Create Supabase table/policies by running [`supabase-schema.sql`](supabase-schema.sql) in Supabase SQL Editor.

4. Start the app:

```bash
npm run start
```

## Clean Route Structure

- `/` → auth entry (social + password entry)
- `/login`
- `/register`
- `/verify-email`
- `/forgot-password`
- `/onboarding` (single multi-step onboarding screen)
- `/home` (tabs home)
- `/notifications`

Internally these are organized with Expo Router groups:

- `app/(auth)`
- `app/(onboarding)`
- `app/(tabs)`

## Auth + Onboarding Flow

1. User lands on `/`.
2. User signs in with Clerk OAuth or email/password.
3. If `onboardingComplete` is `false`, user is routed to `/onboarding`.
4. On onboarding finish, app saves profile + `onboardingComplete` and routes to `/home`.
5. If already onboarded, user goes straight to `/home`.
6. On the final onboarding step, profile data is upserted to Supabase table `member_profiles`.

## Clerk Integration

- `ClerkProvider` is configured in [`app/_layout.tsx`](app/_layout.tsx).
- Auth state and actions are centralized in [`store/AuthContext.tsx`](store/AuthContext.tsx).
- Custom UI auth screens are in `app/(auth)`.

## Supabase Integration

- Supabase client setup: [`lib/supabase.ts`](lib/supabase.ts)
- Onboarding profile upsert: [`lib/supabaseProfiles.ts`](lib/supabaseProfiles.ts)
- Final onboarding submit flow: [`app/(onboarding)/onboarding.tsx`](app/(onboarding)/onboarding.tsx)
