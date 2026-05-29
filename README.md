
## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`

2. Set up environment variables in `.env.local` (copy from `.env.example`):
   - `GEMINI_API_KEY`: Your Gemini API key
   - `VITE_GOOGLE_SHEETS_WEBHOOK_URL`: Google Apps Script webhook URL (optional)
   - `VITE_CLERK_PUBLISHABLE_KEY`: Your Clerk publishable key
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

3. **Set up Clerk** (optional):
   - Create a Clerk account at https://clerk.com
   - Create a new application and enable Google OAuth provider
   - Copy your publishable key to `.env.local`

4. **Set up Supabase** (optional):
   - Create a Supabase project at https://supabase.com
   - In the SQL Editor, create these tables:

   ```sql
   CREATE TABLE user_progress (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id TEXT NOT NULL UNIQUE,
     selected_level INTEGER DEFAULT 0,
     completed_levels INTEGER[] DEFAULT '{}',
     quiz_selections JSONB DEFAULT '{}',
     quiz_results JSONB DEFAULT '{}',
     feedback_count INTEGER DEFAULT 0,
     created_at TIMESTAMP DEFAULT NOW(),
     updated_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE user_feedback (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id TEXT NOT NULL,
     mood TEXT,
     note TEXT,
     language TEXT,
     completed_levels INTEGER,
     created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
   CREATE INDEX idx_user_feedback_user_id ON user_feedback(user_id);
   ```

   - Enable Row Level Security (RLS) on both tables if desired
   - Copy your project URL and anon key to `.env.local`

5. Run the app:
   `npm run dev`

## Features

- **Bilingual interface**: English and French
- **Interactive lessons**: 4-level progressive learning path on low-cost digitalization
- **Quiz checkpoints**: Instant feedback and mastery validation
- **Local progress tracking**: Browser storage (or cloud via Supabase + Clerk)
- **Lightweight feedback loop**: Mood and note collection
- **Audio ambiance**: Immersive learning experience with water-drop sound design
- **Responsive design**: Mobile-first, Tailwind CSS, Framer Motion animations
