# RP237 Innovator Hub - Clerk & Supabase Setup Guide

This guide walks through setting up Clerk authentication and Supabase cloud persistence for the RP237 Innovator Hub learning platform.

## Prerequisites

- Node.js 18+
- npm or yarn
- A Clerk account (https://clerk.com)
- A Supabase account (https://supabase.com)

## Step 1: Clerk Setup

### 1.1 Create a Clerk Application

1. Go to https://dashboard.clerk.com and sign in/create account
2. Click **"Create application"**
3. Choose **Google** as your preferred authentication method (or add it later)
4. Complete the application creation
5. In the Clerk dashboard, go to **API Keys** (left sidebar)
6. Copy your **Publishable Key** (starts with `pk_`)
7. Add it to `.env.local`:

   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
   ```

### 1.2 Configure Google OAuth (Optional but Recommended)

1. In your Clerk application, go to **Settings > Social Connections**
2. Click on **Google**
3. If you don't have Google OAuth credentials, Clerk will guide you to create them
4. Enable the connection
5. Save changes

## Step 2: Supabase Setup

### 2.1 Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click **"New Project"**
3. Choose a name (e.g., `rp237-innovator-hub`)
4. Choose a region close to your users
5. Create a strong database password
6. Click **"Create new project"** (this takes 2-3 minutes)

### 2.2 Get Your Credentials

Once the project is created:

1. Go to **Project Settings** (bottom of left sidebar)
2. Click **API**
3. Copy:
   - **Project URL** (e.g., `https://xxxxxxxxxxxx.supabase.co`)
   - **Anon Public** key (under "Project API keys")

4. Add them to `.env.local`:

   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```

### 2.3 Create Database Tables

1. In Supabase, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy all the SQL from [supabase-setup.sql](./supabase-setup.sql)
4. Paste it into the query editor
5. Click **"Run"**

The tables `user_progress` and `user_feedback` will be created.

### 2.4 (Optional) Enable Row Level Security

To restrict users from seeing each other's data:

1. Go to **Authentication > Policies** (or **RLS** in the table view)
2. Follow the commented RLS policies in [supabase-setup.sql](./supabase-setup.sql)
3. Uncomment and run them in the SQL Editor

**Note**: The app currently uses the Anon key (no RLS), so all authenticated users can see all progress. For production, enable RLS and use a service role key or implement proper policies.

## Step 3: Run the App

1. Install dependencies:
   ```
   npm install
   ```

2. Create `.env.local` with your credentials:
   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
   VITE_SUPABASE_URL=https://...
   VITE_SUPABASE_ANON_KEY=...
   ```

3. Start the dev server:
   ```
   npm run dev
   ```

4. Open http://localhost:3000 in your browser

## How It Works

### Authentication Flow

1. User clicks "Sign In" in the header
2. Clerk modal opens with Google sign-in option
3. User signs in with Google
4. User ID is stored in `user` state

### Progress Sync

1. When user completes a lesson or submits feedback, progress updates locally first
2. If user is signed in, progress is synced to Supabase `user_progress` table
3. On app load, if user is signed in, progress is loaded from Supabase
4. If no Supabase credentials are set, app uses local storage only (fallback mode)

### Feedback Flow

1. User fills mood + note and clicks "Send feedback"
2. Feedback is saved to local state
3. If signed in, feedback is also saved to Supabase `user_feedback` table
4. Feedback sent to Google Sheets webhook (if configured)

## Troubleshooting

### Sign-in button doesn't work

- Verify `VITE_CLERK_PUBLISHABLE_KEY` is set correctly
- Check browser console for errors (F12 > Console)
- Ensure Clerk app is active in dashboard

### Progress not syncing to Supabase

- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Check browser console for errors
- Verify `user_progress` table exists in Supabase
- Check Supabase logs in **Logs > API** tab

### Supabase connection fails

- Verify you're using the correct anon key (not service key)
- Check that the project is running (green status in Supabase dashboard)
- Verify your IP/domain isn't blocked by CORS
- Test with: `curl https://your-project.supabase.co/rest/v1/user_progress -H "apikey: your_anon_key"`

## Production Deployment

Before deploying to production:

1. **Enable Row Level Security (RLS)** on both tables
2. **Use environment variables** for all secrets (never commit `.env.local`)
3. **Test authentication** with real Clerk production keys
4. **Set up Supabase backups** in project settings
5. **Monitor API usage** in Supabase dashboard
6. **Update Clerk redirect URLs** to your production domain

## Additional Resources

- Clerk Docs: https://clerk.com/docs
- Supabase Docs: https://supabase.com/docs
- RP237 Innovator Hub README: [README.md](./README.md)
