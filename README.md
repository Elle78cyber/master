# THE 2027 PROJECT

A private 2027 personal command centre built with Next.js, Supabase and Vercel.

## Authentication update
- Email/password login with Supabase Auth (no public registration).
- Server-rendered dashboard with a verified Supabase user and a single approved user UUID.
- HTTP-only session cookies, middleware refresh and sign-out.
- Missing configuration or failed verification never displays the dashboard.

## Install this update in an existing project
1. In Supabase Authentication > Users, copy the UUID of your existing, confirmed account. In the Auth sign-in/provider settings turn off new user sign-ups and anonymous sign-ins; leave email/password sign-in enabled.
2. In the Vercel project's Environment Variables settings, keep the two existing variables and add `APP_OWNER_USER_ID`, with the exact user UUID as its value. Keep the owner variable server-only (do not add the NEXT_PUBLIC prefix).
3. Upload the contents of this ZIP to the root of the existing GitHub repository; preserve the app, lib and supabase folder structure. Commit the changes. Vercel will build and deploy the update.
4. Open the production URL in a private/incognito window. Verify that the login screen appears, not the dashboard. Check an incorrect password, successful sign-in, refresh, sign-out, and reopening the app while signed out. Repeat sign-in and sign-out on the second device.

Do not expose Supabase database passwords, service-role keys or secret keys in GitHub. The URL and publishable/anon key are safe to use only with correct RLS policies.

The migration included here matches the corrected initial SQL already used to create your ten tables. There is no need to rerun it when installing this update.

## Local development
Node.js 22+.
```sh
npm ci
cp .env.example .env.local
# Fill in the three variables locally.
npm run dev
```

## Status and remaining work
The dashboard retains its agreed headline targets and six life areas. It is not yet a working activity/financial/care tracker. No personal database records are seeded or written by this update. Live authentication and database access policies must be tested on the deployed app before real financial or caregiving data is entered. Future data routes must independently validate the authorised account and rely on RLS.

The email and password for the app are the credentials of the user you created in Supabase Authentication, not the password for your Supabase management dashboard. If you forget it, reset it securely through the provider or implement a properly configured password-recovery flow in a later release.
