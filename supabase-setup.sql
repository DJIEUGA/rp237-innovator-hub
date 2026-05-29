-- Supabase SQL setup for RP237 Innovator Hub

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Progress Table
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  selected_level INTEGER DEFAULT 0,
  completed_levels INTEGER[] DEFAULT '{}',
  quiz_selections JSONB DEFAULT '{}',
  quiz_results JSONB DEFAULT '{}',
  feedback_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Feedback Table
CREATE TABLE IF NOT EXISTS user_feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  mood TEXT,
  note TEXT,
  language TEXT,
  completed_levels INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_feedback_user_id ON user_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_user_feedback_created_at ON user_feedback(created_at);

-- Optional: Enable Row Level Security (RLS)
-- Uncomment the lines below to enable RLS policies

-- ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE user_feedback ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (optional)
-- ALTER TABLE user_progress FORCE ROW LEVEL SECURITY;
-- ALTER TABLE user_feedback FORCE ROW LEVEL SECURITY;

-- Policy: Users can read/write their own progress
-- CREATE POLICY "Users can read their own progress"
--   ON user_progress FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can update their own progress"
--   ON user_progress FOR UPDATE
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own progress"
--   ON user_progress FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);

-- Policy: Users can read/write their own feedback
-- CREATE POLICY "Users can read their own feedback"
--   ON user_feedback FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own feedback"
--   ON user_feedback FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);
