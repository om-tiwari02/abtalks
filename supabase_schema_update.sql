-- ========================================================
-- ABTalks Challenge — Database Schema Update (DDL)
-- Paste and execute this in your Supabase SQL Editor.
-- ========================================================

-- 1. Update `challenge_days` table to support track-specific AI generated tasks
ALTER TABLE public.challenge_days 
ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'Web Development',
ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]'::jsonb;

-- Remove the unique constraint on day_number if it exists (since a day can now have multiple tracks)
ALTER TABLE public.challenge_days DROP CONSTRAINT IF EXISTS challenge_days_day_number_key;

-- Add a unique constraint for (day_number, track) so we don't generate duplicates for the same track
ALTER TABLE public.challenge_days ADD CONSTRAINT challenge_days_day_number_track_key UNIQUE (day_number, track);

-- 2. Create `custom_tasks` table for student customization
CREATE TABLE IF NOT EXISTS public.custom_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_number INT NOT NULL,
  task_title TEXT NOT NULL,
  task_description TEXT NOT NULL,
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  resources JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id, day_number)
);

-- 3. Enable RLS on `custom_tasks`
ALTER TABLE public.custom_tasks ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for `custom_tasks`
-- A user can only see and modify their own custom tasks
CREATE POLICY "Users can manage their own custom tasks" 
  ON public.custom_tasks 
  FOR ALL 
  USING (auth.uid() = profile_id);

-- 5. Trigger for updated_at on custom_tasks
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_custom_tasks_updated_at ON public.custom_tasks;
CREATE TRIGGER set_custom_tasks_updated_at
  BEFORE UPDATE ON public.custom_tasks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Note: The Edge Functions will need permission to insert into challenge_days.
-- Since the service_role key will be used by the Edge Functions, it bypasses RLS, so no extra policy is needed for challenge_days inserts.
