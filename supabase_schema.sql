-- ========================================================
-- ABTalks 60-Day Challenge — Supabase Database Schema (DDL)
-- Paste and execute this in your Supabase SQL Editor.
-- ========================================================

-- 1. Create Profiles Table (Linked to Auth Users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  track TEXT NOT NULL DEFAULT 'Web Development',
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  freezes_available INT NOT NULL DEFAULT 2,
  freezes_used INT NOT NULL DEFAULT 0,
  total_days_completed INT NOT NULL DEFAULT 0,
  challenge_length INT NOT NULL DEFAULT 60,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create Badges Table
CREATE TABLE IF NOT EXISTS public.badges (
  id TEXT PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  earned BOOLEAN NOT NULL DEFAULT FALSE,
  earned_at TIMESTAMPTZ
);

-- 3. Create Challenge Days Table (Static Shared Content)
CREATE TABLE IF NOT EXISTS public.challenge_days (
  id SERIAL PRIMARY KEY,
  day_number INT UNIQUE NOT NULL,
  task_title TEXT NOT NULL,
  task_description TEXT,
  resources JSONB DEFAULT '[]'::jsonb
);

-- 4. Create Submissions Table
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_number INT NOT NULL,
  github_url TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id, day_number)
);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Badges Policies
CREATE POLICY "Badges are viewable by everyone" 
  ON public.badges FOR SELECT USING (true);

CREATE POLICY "Users can insert/update their badges" 
  ON public.badges FOR ALL USING (auth.uid() = profile_id);

-- Challenge Days Policies (Shared read-only)
CREATE POLICY "Challenge days are viewable by everyone" 
  ON public.challenge_days FOR SELECT USING (true);

-- Submissions Policies
CREATE POLICY "Submissions are viewable by everyone" 
  ON public.submissions FOR SELECT USING (true);

CREATE POLICY "Users can manage their own submissions" 
  ON public.submissions FOR ALL USING (auth.uid() = profile_id);

-- 7. Trigger Function for Auto-Creating Profile & Badges on Auth Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, track)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'name', 'New Student'),
    COALESCE(NEW.raw_user_meta_data->>'track', 'Web Development')
  );

  INSERT INTO public.badges (id, profile_id, name, earned) VALUES
    ('first-commit-' || NEW.id, NEW.id, 'First Commit', FALSE),
    ('7-day-' || NEW.id, NEW.id, '7-Day Warrior', FALSE),
    ('30-day-' || NEW.id, NEW.id, '30-Day Legend', FALSE);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger Registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
