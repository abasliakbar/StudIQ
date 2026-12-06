# Supabase authentication setup

The app reads its project URL and publishable key from `.env.local` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Do not put a service role key in browser environment variables.

## Redirect URL allow list

In the Supabase dashboard, open **Authentication → URL Configuration**:

1. Set **Site URL** to the deployed StudIQ origin.
2. Add the exact deployed origin to **Redirect URLs** (for example, `https://studiq.example.com`).
3. For local development, add `http://localhost:5173` and `http://127.0.0.1:5173`.

The app sends email confirmation, password recovery, and OAuth users back to `window.location.origin`, so each origin where the app runs must be in this allow list.

## Google sign-in

Google OAuth credentials are not included in the app configuration. To enable Google sign-in:

1. In Google Cloud Console, create or select a project and configure the **OAuth consent screen**.
2. Create an **OAuth client ID** with application type **Web application**.
3. In the OAuth client, add each StudIQ web origin (including local development) as an **Authorized JavaScript origin**.
4. In Supabase, open **Authentication → Sign In / Providers → Google**, enable the provider, and paste the Google **Client ID** and **Client secret**. Save.
5. Copy the callback URL shown by Supabase for the Google provider (normally `https://<project-ref>.supabase.co/auth/v1/callback`) into the Google OAuth client's **Authorized redirect URIs**.
6. Confirm the deployed origin and local development origins are present in Supabase's **Redirect URLs** list above.

Email/password auth uses Supabase's email provider. To require email confirmation, enable **Confirm email** under **Authentication → Sign In / Providers → Email**. The app displays a confirmation message when signup returns without an active session.
