# Meridian Frontend

Next.js App Router frontend for Meridian. See [../README.md](../README.md) for the project plan, success criteria, and test commands.

```powershell
npm.cmd run dev
```
# Meridian

## Supabase setup

1. Copy `.env.local.example` to `.env.local` in this `frontend` directory and add the Supabase Project URL and publishable key.
2. In Supabase, open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. In **Authentication → URL Configuration**, set the site URL to your local app URL (usually `http://localhost:3000`) and add it to the allowed redirect URLs.
4. Start the app with `npm run dev`, create an account, and check your email if confirmation is enabled.

Each account gets a private board initialized with the sample cards. Board changes are saved to Supabase. Access is restricted by row-level security.
