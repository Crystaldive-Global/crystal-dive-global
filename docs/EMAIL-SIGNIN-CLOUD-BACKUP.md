# Optional email sign-in and cloud backup

## Implemented in the review branch

- Optional passwordless email-link sign-in through Supabase Auth.
- Explicit **Back up now** action; no automatic upload of field notes or collection records.
- Explicit restore with confirmation because it replaces the current device's two backed-up local stores.
- Sign out, local JSON export, and configuration/error status messages.
- Existing offline field notebook and saved collection remain local-first.

## Current scope and limitations

The initial backup payload includes `cd_field_records_v1` (field notebook) and `cd_saved` (saved collection) only. It does not back up every form field, photographs, app preferences, or AI scan images. It uses one latest backup per user; this is not version history. There is no background sync or automatic merge. Restore requires the user to confirm replacement. Verify the saved collection's shape in the deployed app before enabling subscriber backups.

## Setup before testing

1. Create a Supabase project and enable Email sign-in in Authentication providers.
2. Configure the site's allowed redirect URLs for the exact preview frontend URL(s), including the app page path where appropriate.
3. In Supabase SQL Editor, run `backend/supabase/user-backups.sql`.
4. Copy `account-backup-config.js` and set `supabaseUrl` to the project URL and `supabaseAnonKey` to the project's public anon/publishable key. Never use a service-role key in the browser or commit one to GitHub.
5. Set the Supabase Auth Site URL and email template / SMTP configuration. Test email delivery and deep-link return on Android and desktop.
6. Deploy only to a non-production preview. Test sign-in, own-user-only RLS, backup, restore, sign-out, expired links, offline behavior, and another user's inability to read a backup.

## Data and privacy

- Cloud backup sends the two listed local stores only after a user presses **Back up now**.
- The browser communicates with Supabase over HTTPS; RLS policies restrict each backup row to its owner. Do not claim end-to-end encryption: the service stores JSON data and the project must be configured and reviewed appropriately.
- Field notes can contain sensitive site coordinates. Explain cloud upload clearly and require deliberate user action.
- Local JSON export is available without sign-in. Browser storage may be cleared, so users should export important work.
- Account deletion is not implemented in this client; implement a trusted server-side deletion workflow and publish a privacy policy before general release.
- No AI image or photo files are included in this first backup payload.

## Release gate

Do not advertise cloud backup as available until Supabase is configured, the SQL is applied, email links are verified, RLS tests pass, and backup/restore are tested on the actual preview and Android app. This branch change alone does not configure or deploy the service.
