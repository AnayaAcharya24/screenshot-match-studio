# APPATHON

An inter-collegiate innovation and application competition site, with public registration and project submission plus a password-protected organiser portal.

## Admin Portal

Open `/admin` directly or use **Admin Portal** in the public footer's Explore section. The portal includes Overview, Registrations, Projects, Judges & Scores, Content & Dates, Emails, and Audit Log.

### Demo Mode

Demo Mode uses only the sample records in `src/lib/admin-demo.ts`, held in browser memory. Its edits and audit entries are not written to the backend and disappear when the page reloads. The evaluation credentials are intentionally public and are intercepted before any live authentication request:

- Email: `admin@appthon.in`
- Password: `Appathon@2026`

The demo email is reserved for Demo Mode and cannot be used by the live sign-in form. Demo credentials have no production database permissions. Change or disable these evaluation credentials before a real deployment.

### Live Mode and the first authorised administrator

Live Mode requires a backend Auth account and a server-checked `admin` role. Every live administration function checks that role on the server; browser state is never treated as proof of access. There is no public administrator signup and no account is created automatically.

To configure the first administrator manually:

1. Open **View Backend** in Lovable and create the organiser's user in the backend Auth area with a unique, private password.
2. Copy that user's UUID.
3. In the backend database, open `public.user_roles` and add a row with `user_id` set to the UUID and `role` set to `admin`.
4. Sign in at `/admin` using that organiser account, not the evaluation credentials. The server verifies the role before loading Live Mode.
5. To revoke access later, remove that user's `admin` row from `public.user_roles`.

At the time of this update, no authorised administrator roles are configured, so this manual setup is still required. Do not assign a live role to the evaluation account.

### Architecture

- `src/routes/admin.tsx` — entry screen, demo/live separation, and admin navigation.
- `src/components/admin/AdminContext.tsx` — browser-only sample state versus live queries and mutations.
- `src/lib/admin-panel.functions.ts` — authenticated server functions with server-side administrator checks.
- `src/lib/admin.server.ts` — shared role verification and audit logging.
- Private project files use short-lived signed links after an administrator check.

## Email queue and future Resend delivery

Registration currently queues the existing confirmation for both registered team members. Project submission queues its confirmation for the verifying registered email address. These flows are unchanged.

**Actual email delivery is not enabled.** The Emails page shows a Resend configuration interface, planned template types, and the existing queue. Retry only changes a failed message back to `queued`; it does not claim delivery.

`src/lib/email-delivery.server.ts` contains a server-only queue processor for later activation. Nothing calls it yet. It supports claiming queued rows as `sending`, recording provider failures as `failed`, and recording `sent` only after an accepted provider response. It cannot contact Resend unless explicit activation, a secure key, and a verified sender are all present.

Future setup, deliberately deferred:

1. Verify the sender email address or sending domain in Resend. Use a verified sender for participant mail; a provider test sender may be restricted to the account owner.
2. Add `RESEND_API_KEY` through **Project Settings → Secrets** or the project's secure server environment. Never put it in frontend source, browser storage, cookies, or a client-readable table.
3. Configure server-only `RESEND_FROM_EMAIL` with the verified address. Optionally configure `RESEND_SENDER_NAME` (defaults to `APPATHON`) and `RESEND_REPLY_TO_EMAIL`.
4. Add an authorised or scheduled server-side caller for `processEmailQueue`, test delivery and failure handling, and only then set `EMAIL_DELIVERY_ENABLED=true` in the server environment.
5. Confirm queued, sending, sent, and failed states in the Admin Portal. Do not mark a message sent without confirmation from Resend.

No Resend key is configured in the project at this stage, and no external email request is made by the site.

## Checks

```sh
bunx vitest run src/test/admin-access.test.ts src/test/email-delivery.test.ts src/test/admin-logic.test.ts
```
