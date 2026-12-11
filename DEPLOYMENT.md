# Deploy stackd on Vercel

1. Import `MNegi17/stackd` into Vercel.
2. Use the repository root (`./`), framework **Vite**, Node.js **22.x**, build command `npm run build`, and output directory `dist`.
3. Add these environment variables before deploying:
   - `VITE_SUPABASE_URL`: your Supabase project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: your Supabase publishable/anon key. Never use a service-role key.
4. Deploy. In Supabase > Authentication > URL Configuration, set Site URL to your final Vercel/custom domain and add that origin to Redirect URLs. Keep any existing origins still in use by the Android APK.
5. Test signup, email confirmation, login, refresh on `/app`, and the APK download link.

The existing database already has migrations 001–003 applied; do not rerun the original migrations on it. A new Supabase project needs all three in order.

The Android APK is bundled separately. Its existing email confirmation/reset redirect still uses the previous hosted domain; retain that URL in Supabase until rebuilding the APK for the final domain. Web authentication uses its current origin automatically.

Environment files, signing keys, SDKs, dependency folders and build output are excluded from this repository. The v0.2 testing APK is included under `public/downloads` for the landing-page download.

Vercel reference: https://vercel.com/docs/frameworks/frontend/vite
