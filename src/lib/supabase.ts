import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type UserProgress = {
  id: string;
  user_id: string;
  selected_level: number;
  completed_levels: number[];
  quiz_selections: Record<number, number | null>;
  quiz_results: Record<number, 'idle' | 'correct' | 'wrong'>;
  feedback_count: number;
  created_at: string;
  updated_at: string;
};

export type UserFeedback = {
  id: string;
  user_id: string;
  mood: string;
  note: string;
  language: string;
  completed_levels: number;
  created_at: string;
};

export async function fetchUserProgress(userId: string): Promise<UserProgress | null> {
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.warn('Failed to fetch user progress:', error);
    }

    return data || null;
  } catch (err) {
    console.warn('Error fetching user progress:', err);
    return null;
  }
}

export async function saveUserProgress(userId: string, progress: Omit<UserProgress, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<UserProgress | null> {
  if (!supabase) {
    return null;
  }

  try {
    const existing = await fetchUserProgress(userId);

    if (existing) {
      const { data, error } = await supabase
        .from('user_progress')
        .update({
          ...progress,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.warn('Failed to update user progress:', error);
      }

      return data || null;
    } else {
      const { data, error } = await supabase
        .from('user_progress')
        .insert([
          {
            user_id: userId,
            ...progress,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        console.warn('Failed to create user progress:', error);
      }

      return data || null;
    }
  } catch (err) {
    console.warn('Error saving user progress:', err);
    return null;
  }
}

export async function submitFeedback(userId: string, feedback: Omit<UserFeedback, 'id' | 'user_id' | 'created_at'>): Promise<UserFeedback | null> {
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('user_feedback')
      .insert([
        {
          user_id: userId,
          ...feedback,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.warn('Failed to submit feedback:', error);
    }

    return data || null;
  } catch (err) {
    console.warn('Error submitting feedback:', err);
    return null;
  }
}
