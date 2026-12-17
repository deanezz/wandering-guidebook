# Database restore runbook — safe staging procedure

Status: **not executed**. This runbook is intentionally conservative. Do not run a restore against production or the original Lovable database.

## Backup confirmed

- File: `wandering-guidebook_261216.backup`
- Format: PostgreSQL custom archive (magic `PGDMP`, archive version 1.16)
- Size: 837,981 bytes
- SHA-256: `83f6f2dfd6f005d0ef638013bc979788d2d1b01a4cbfaaf06906419a56a32a09`
- A raw identifier scan found application objects including `travel_posts`, `travel_post_booking_details`, `user_roles`, `subscriptions`, `lifetime_memberships`, `club_countries`, and `destinations`.
- A raw string scan is not an archive TOC, schema review, integrity check, or successful restore.

## Why this has not been restored yet

The current execution environment has no `pg_restore`, `psql`, `pg_dump`, Supabase CLI, Docker, or Podman. There is also no connected Supabase project/database action available to this session, and no target database connection has been configured. The Supabase database password must never be pasted into chat or committed to GitHub.

The archive header reports custom-format version 1.16. Use PostgreSQL client tools compatible with the archive's producing PostgreSQL major version (the source project was reported as PostgreSQL 17). Do not assume PostgreSQL 16's `pg_restore` can read it.

## Mandatory preflight

1. Work in a disposable local/staging PostgreSQL 17 instance, not the live project.
2. Verify the backup checksum and preserve the original file unchanged.
3. Run `pg_restore --list` and save the complete TOC privately. Review every schema, extension, function, trigger, table, sequence, owner, ACL and data section.
4. Confirm the target Supabase project reference and region in the dashboard. Confirm it is the intended empty project. Do not infer project identity from a previously transcribed screenshot.
5. Review the target's existing Supabase-managed schemas and extensions before choosing restore entries.
6. Prepare a schema/data mapping for `public` application objects, auth identities, storage metadata and storage binary objects separately.

## Important Supabase restore constraints

- Do not blindly restore `auth`, `storage`, `extensions`, `realtime`, `graphql`, `vault`, `supabase_functions`, `supabase_migrations`, or other platform-managed schemas over a fresh Supabase project.
- Do not assume restoring `public` alone is sufficient: application tables may reference `auth.users`, and restoring rows without their referenced identities can fail or break ownership.
- Plan user/auth migration using Supabase's supported migration approach. Preserve user IDs where supported and validate identity providers, password hashes, MFA and email confirmation behavior. If credentials cannot be migrated safely, plan a controlled password reset/recovery flow rather than fabricating identities.
- Storage object rows/metadata do not contain the binary files. Transfer each bucket's objects separately and preserve paths, content types, cache metadata and privacy. Keep private buckets private.
- Do not restore secrets, API keys, payment credentials, webhook secrets, or database passwords from a dump into source control.
- Preserve Paddle subscriptions and webhook idempotency. Never replay historical payment webhooks as part of database restore.

## Restore strategy after TOC review

1. Restore into an isolated PostgreSQL 17 staging database first, with ownership and ACL restoration disabled unless there is a specific reviewed reason otherwise.
2. Validate row counts, constraints, indexes, triggers, functions, extensions, sequences, and representative records in staging.
3. Create a target-specific restore list that excludes Supabase-managed objects and any incompatible source platform objects.
4. Create/verify required extensions and target platform dependencies using Supabase-supported mechanisms.
5. Migrate auth identities using the supported process and validate user IDs before loading dependent application rows.
6. Restore reviewed application schema and data into the new Supabase project. Prefer separate schema and data phases so failures are diagnosable.
7. Transfer storage objects separately; verify private/public bucket policies and object counts.
8. Compare source and target counts for each application table, sample relationships, RLS policies, functions, triggers, and storage objects.
9. Run the application against a preview environment with the new project credentials stored only in deployment secrets.
10. Test anonymous/member/admin access, Premium sections, login/recovery, Paddle webhook verification, and existing subscription entitlements.
11. Keep the original project live and intact until all gates pass and a rollback plan is tested.

## Current execution status

- Backup file exists in the working container and its custom archive header/size were verified.
- Full TOC review: **not done** (no `pg_restore` available).
- Staging restore: **not done**.
- New Supabase project connection: **not available to this session**.
- Target schema/data restore: **not done**.
- Auth identity migration: **not done**.
- Storage object transfer: **not done**.
- Application connection cutover: **not done**.
- Production cutover: **not done**.

This document is a safety/runbook artifact, not evidence that a restore or migration has succeeded.
