Deployment instructions: [Deploy on Vercel](DEPLOYMENT.md).

# stackd

A responsive personal finance app for everyday spending, EMIs, budgets and goals. React, TypeScript, Vite, Lucide, Recharts and Supabase. Amounts and exports use Indian Rupees.

## Run locally

Requires Node.js 22.12+ and npm.

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. The home page is the stackd landing page, with dedicated `/signup` and `/login` pages. “Try the demo” opens `/demo`, an **explicitly labeled temporary workspace**. Sample records and changes remain in memory and reset on refresh. Signed-in users enter `/app`. No financial records are stored in localStorage, IndexedDB or the service-worker cache.

The landing page includes an interactive, labeled spending example and shopping-reduction scenario. Analytics shows both highest and lowest categories with recorded positive spending. New transactions begin with four type choices in a compact bottom sheet. Choosing a type reveals the details, with themed keyboard-accessible dropdowns.

```powershell
npm test
npm run build
```

The production output is `dist/`. Serve it over HTTPS, with SPA navigation falling back to `index.html`. The private Sites deployment is configured in `.openai/hosting.json`.

## Connect your own Supabase project

This checkout is now configured for `zpuouyysxkddituiezmo.supabase.co`.
`.env.production` contains only the browser-safe project URL and publishable key
and is tracked so production rebuilds retain the connection. `.env` configures
local development and remains ignored. Never put secret or service-role keys in
either frontend configuration file.

The project API and the base/second-migration columns were checked successfully.
Email signup is enabled and requires email confirmation. Complete Authentication
→ URL Configuration with the deployed Site origin before signing up:

`https://spendrova-personal-finance-manan.purpleunited-9461.chatgpt.site`

Use it for Site URL and add the same origin under Redirect URLs. Then open the
app, click **Sign in to save your data**, create an account, and confirm your email.
End-to-end signed-in CRUD still requires your account session. Receipt upload has been removed from the transaction editor; existing receipt references are preserved.

1. Create a Supabase project. Keep its database password and service-role key private.
2. In the Supabase SQL editor, execute these files **once, in order**:
   - `supabase/migrations/001_spendrova.sql`
   - `supabase/migrations/002_backup.sql`
   - `supabase/migrations/003_daily_expenses.sql`
3. Copy `.env.example` to `.env` in this directory:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

   The publishable/anon key is designed for browser clients. RLS protects the records; never place a `service_role` key, database password or AI secret in a `VITE_` variable. `.env` is ignored by Git.

4. In **Authentication → URL Configuration**, set the production Site URL and allow the local Vite URL (normally `http://127.0.0.1:5173`) as a redirect URL. Add the exact production origin for email confirmation/password recovery.
5. Enable email/password authentication and email confirmation. Configure a production SMTP provider before relying on signup and password-reset email delivery. Set a minimum password length of 12 in Supabase; the UI also requires 12 characters.
6. Restart Vite after editing `.env`. For deployment, rebuild using the environment variables and republish `dist/`.
7. Click **Sign in to save your data**, then create your account and verify your email. A real account begins empty: demo data is never automatically copied into it.
8. Add an account with its opening balance, then add income, expenses, budgets and goals. You may deliberately export and import a demo backup for testing, but do not mistake its sample values for personal activity.

### Live integration acceptance checks

The app was built without credentials at your request. Before using real financial data:

- Sign up, confirm email, sign out/in, and exercise the reset-password email link.
- Create/edit/delete one entry in each module and verify it after signing back in.
- Open Add transaction, choose a type, and confirm the compact sheet reveals the details.
- Sign in as a second test user and verify the first user's data cannot be accessed.
- Record a transfer and a refund; verify account balances and dashboard totals.
- Create a due subscription, sync twice, and verify only one expense is recorded.
- Export a backup, restore it, and verify balances. Restore is an atomic replacement, not a merge.
- Verify mobile layouts, keyboard focus, touch targets, installability and offline reload in your browsers.

## Included workflows

- Overview, recent activity, cash flow, category breakdown, monthly budget remaining, savings and upcoming bills.
- Expense/income/refund/transfer entry; editing, deletion, bulk deletion, search, category/payment/type/date filters, sorting and pagination.
- Accounts with opening balances and transaction history. All money movement is manual; there is no bank connection.
- Overall and category budgets, custom periods, prior-period rollover, warning thresholds and previous-month spending.
- Analytics using stored transactions: cash flow, daily/weekly/monthly trends, full-year comparison, savings rate, growth and largest purchases.
- Goals with savings contributions/withdrawals, milestone indicators, completion status and a monthly contribution plan for the target date. Goal allocations do not count as new income or account transfers.
- Subscription schedules with normalized monthly/annual totals and manually tracked cancellation state. Marking cancelled does not contact the actual service provider.
- Bills with due/reminder dates, overdue status, recurring bills and atomic “mark paid” expense creation. Paid bills are immutable in the bill editor; adjust the recorded expense in Transactions.
- Contextual rule-based assistant, explicitly labeled. It answers using workspace records and never calls an external AI provider.
- Profile, theme, in-app reminders, custom categories, account management, password change, account deletion and backup/restore.
- CSV, actual `.xlsx` workbooks and browser Print → Save as PDF exports. PDF includes every filtered transaction, not just the current page. Export files are unencrypted—store them privately.
- PWA manifest, 192/512px icons and a service worker that caches only an explicit list of static app assets.

## Important behavior

**Persistence and authentication.** Real records live in PostgreSQL under owner-only RLS. Sign-in persists in browser storage on web and Android Keystore-encrypted storage in the APK. Sign out on shared devices. Financial records are fetched from Supabase. Demo records are disposable in-memory state.

**Recurrence.** Due subscriptions and recurring transactions are generated on sign-in and explicit synchronization. There is no background cron or push notification service. Renewal keys are unique per owner/schedule/date, and row locks prevent duplicate catch-up. A schedule's next date is advanced in the same transaction. Notifications are in-app reminders when the app is open. End-of-month renewal dates clamp to the next month's last day; subsequent intervals use the clamped date.

**Balances.** Opening balance plus all recorded income/refunds, minus expenses, plus incoming transfers and minus outgoing transfers. Dashboard balance is all-time; income, expenses, savings and charts use the selected date range. Budget/goal/bill cards retain their own stated periods. Credit card repayments should be entered as transfers, while purchases are expenses.

**Money.** PostgreSQL uses `numeric(14,2)`. Browser sums use integer paise to avoid floating-point accumulation. Refunds reduce expenses, including category spending. Zero income produces a zero savings rate. Goal allocations do not debit an account; they earmark existing savings.

**Backup.** JSON restore replaces all current finance records in one database transaction, remaps IDs and assigns ownership to the signed-in user. Cross-user account references are rejected. Receipt binaries and goal-contribution history are not included; receipt pointers are retained only for the same owner. CSV is an export format; arbitrary bank-statement imports are not implemented.

**Deletion.** Account deletion removes receipt files via the Storage API, then deletes the authenticated user and cascades their database records. This requires a valid session. A failed receipt cleanup aborts account deletion and displays an error.

**Offline.** Only the static shell works offline. Supabase calls require connectivity. No offline financial write queue is provided. The service worker is registered on production origins without an explicit port; local Vite development does not install it. Updates activate after older app tabs close.

## Architecture

- `src/App.tsx`: pages, forms, shared components and application interactions.
- `src/Landing.tsx` and `src/stackd.css`: public landing page, illustrated examples, interactive spend check, and authentication-page styling.
- `src/model.ts`: date ranges, integer-paise calculations, account balances, budgets and labeled demo fixtures.
- `src/data.ts`: Supabase client, database reads/writes and RPC calls.
- `src/export.ts`: formula-safe OOXML Excel generation; CSV string cells are also protected against formula injection.
- `src/style.css`: responsive design system, sidebar/bottom navigation and dark theme.
- `supabase/migrations/`: tables, relational constraints, RLS, private receipts, recurrence, goal and bill transactions, backup restore.
- `src/*.test.*`: calculation, workbook and embedded PostgreSQL integration tests.

## Verification and limits

Production TypeScript/Vite build and automated calculation/database/export tests pass. PostgreSQL integration tests use PGlite with test-only Supabase Auth/Storage schemas; they verify CRUD, RLS, constraints, atomic operations and duplicate prevention. They do not replace live Supabase email/storage tests. Browser automation was unavailable in the build session, so visual desktop/mobile QA and install-flow validation remain unverified.

No hosted AI model, automatic bank integration, background renewal worker or push notifications are configured. The assistant fallback and on-open recurring processing are intentional and labeled. The visual layer uses custom CSS components rather than Tailwind/shadcn.

Design reference: https://dribbble.com/shots/27761098-stackd-Expense-Tracker-Budget-Planner-App-UI

## stackd visual update
Reference palette: lime #C8F53C, white #FFFFFF, charcoal #201F1F, mint #30E48D, blue #61A4F4. Typography uses the locally hosted, SIL Open Font License Bricolage Grotesque variable font from the brand wordmark. Theme preference is the only localStorage value, controlled in Settings. Swipe cards include buttons and keyboard navigation; expense logging has a drag confirmation and a normal submit fallback. The assistant is rule-based, not a connected AI model.

## Android preview v0.2
The landing page links to `public/downloads/stackd-v0.2.apk`. This is a debug-signed Android testing APK, package `app.stackd.mobile`, version name `0.2`, version code `2`, minimum Android 6 (API 23). The launcher icon uses the supplied favicon artwork. The complete web UI is bundled locally using Capacitor; there is no remote `server.url` or dependency on the PC's localhost.

Internet is required for Supabase login and persistent records. Existing stackd email/password accounts work; new users verify their email and return to the app to sign in. Confirmation/reset links use the existing hosted site, not the app's internal localhost origin. The demo is temporary. Sessions persist securely on Android across app restarts. Android exports open the system share sheet using app-cache files cleared on the next app launch. PDF/print uses Android's print dialog. Android Back closes dialogs, navigates back, or minimizes the app.

Install by downloading the APK, opening it, and allowing installation from that browser when Android asks. The hosted Site remains private and may require the owner's ChatGPT sign-in before downloading. A local copy can also be transferred by USB. Physical-device installation, authentication and platform dialogs are not yet verified.

### Rebuild
Portable Java 21 and Android SDK 35 live in ignored `.android-tools/`; Gradle's cache is in `../.g/` to keep Windows paths short. These are not distributed in the APK. With those tools present, run `.\scripts\build-apk.ps1`. The script builds the web assets, excludes any previous APK from the embedded files, syncs Capacitor, compiles, verifies the signature, and copies the APK to `public/downloads/`. Keep the debug signing key for compatible updates; use a separate release key before production distribution. Increment Android's versionCode for the next test release. Run `npm run build` after APK generation to include its download in the hosted site.

The web-app installer remains available as an alternative, including for iPhone. Android APKs do not install on iPhone.
## Android preview v0.2
- Uses the selected lime dollar branding in both themes, launcher icons and favicon.
- Native startup shows a two-second animated splash, then sign-in or the restored account.
- Native auth tokens use AES-GCM encryption with an Android Keystore key. Web auth persists in browser storage. Signing out clears the session.
- Daily auto-entry is available on Overview and Transactions. Set an estimated amount (default 1,000 rupees), account, category and start date. The first entry is recorded immediately; due daily entries catch up on sign-in, sync, app resume or an active-app date change. Paused days are skipped. These are estimates, not bank imports; avoid logging the same spending twice.
- Apply migrations 001, 002 and 003 in order. Migration 003 adds Daily to recurring transaction frequencies. No background cron is configured.
- Install the v0.2 APK over v0.1 to preserve app data. Phone-level launch, keyboard/layout and close/reopen tests require an actual Android device.
