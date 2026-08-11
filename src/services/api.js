import { supabase, isSupabaseConfigured } from './supabaseClient';

// ----------------------------------------------------
// PUBLIC API SERVICE LAYER (SUPABASE ONLY)
// ----------------------------------------------------

export async function fetchProfile(userId) {
  try {
    let { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileErr) throw profileErr;

    // Auto-create profile if missing for current user
    if (!profile) {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'New Student';
      const userTrack = user?.user_metadata?.track || 'Web Development';

      const newProfile = {
        id: userId,
        name: userName,
        track: userTrack,
        current_streak: 0,
        longest_streak: 0,
        freezes_available: 2,
        freezes_used: 0,
        total_days_completed: 0,
        challenge_length: 60
      };

      const { data: inserted } = await supabase
        .from('profiles')
        .insert(newProfile)
        .select('*')
        .maybeSingle();

      profile = inserted || newProfile;
    }

    const { data: badges } = await supabase
      .from('badges')
      .select('*')
      .eq('profile_id', userId);

    return {
      data: {
        name: profile.name,
        track: profile.track,
        currentStreak: profile.current_streak,
        longestStreak: profile.longest_streak,
        freezesAvailable: profile.freezes_available,
        freezesUsed: profile.freezes_used,
        totalDaysCompleted: profile.total_days_completed,
        challengeLength: profile.challenge_length,
        badges: (badges && badges.length > 0) ? badges.map((b) => ({
          id: b.id,
          name: b.name,
          earned: b.earned,
          icon: b.name.includes('Commit') ? 'GitCommit' : b.name.includes('Warrior') ? 'Flame' : 'Trophy'
        })) : [
          { id: '1', name: 'First Commit', earned: false, icon: 'GitCommit' },
          { id: '2', name: '7-Day Warrior', earned: false, icon: 'Flame' },
          { id: '3', name: '30-Day Legend', earned: false, icon: 'Trophy' }
        ]
      },
      error: null
    };
  } catch (err) {
    console.error('Supabase fetchProfile error:', err);
    return { data: null, error: err.message };
  }
}

export async function fetchDays(userId) {
  try {
    // 1. Fetch user's profile to get track
    const { data: profileObj } = await fetchProfile(userId);
    const profile = profileObj?.data;
    const userTrack = profile?.track || 'Web Development';

    // 2. Fetch challenge days for the track
    const { data: days } = await supabase
      .from('challenge_days')
      .select('*')
      .eq('track', userTrack)
      .order('day_number', { ascending: true });

    // 3. Fetch custom tasks for the user
    const { data: customTasks } = await supabase
      .from('custom_tasks')
      .select('*')
      .eq('profile_id', userId);

    const customTasksMap = new Map();
    (customTasks || []).forEach(ct => customTasksMap.set(ct.day_number, ct));

    // 4. Fetch user submissions
    const { data: subs } = await supabase
      .from('submissions')
      .select('*')
      .eq('profile_id', userId);

    const subsMap = new Map();
    (subs || []).forEach((s) => subsMap.set(s.day_number, s));

    const baseDays = days || [];
    
    // We expect 60 days total, let's map over them if they exist, or generate an empty skeleton
    // If baseDays is completely empty (no generated tasks yet), we should probably let UI handle it, 
    // but a skeleton is safer.
    const fullDays = [];
    for (let i = 1; i <= 60; i++) {
      const d = baseDays.find(b => b.day_number === i) || { day_number: i };
      fullDays.push(d);
    }

    const resultDays = fullDays.map((d) => {
      const dayNum = d.day_number;
      const sub = subsMap.get(dayNum);
      const customTask = customTasksMap.get(dayNum);

      let status = 'future';
      if (sub) {
        status = sub.status;
      } else if (profile && (profile.totalDaysCompleted + 1 === dayNum)) { 
        status = 'today';
      } else if (profile && (profile.totalDaysCompleted >= dayNum)) {
        status = 'missed';
      }

      // Override with custom task if it exists
      const taskTitle = customTask ? customTask.task_title : d.task_title || `Day ${dayNum} Challenge`;
      const taskDesc = customTask ? customTask.task_description : d.task_description || `AI generated task for Day ${dayNum} is pending...`;
      const checklist = customTask ? customTask.checklist : (d.checklist || []);
      const resources = customTask ? customTask.resources : (d.resources || []);

      return {
        day: dayNum,
        status: status,
        date: `2026-06-${String(dayNum).padStart(2, '0')}`,
        task: taskTitle,
        description: taskDesc,
        checklist: checklist,
        resources: resources,
        github: sub?.github_url || '',
        linkedin: sub?.linkedin_url || '',
        isCustom: !!customTask,
        isGenerated: !!d.task_title // Tells the UI if we need to call generateAndFetchTask
      };
    });

    return { data: resultDays, error: null };
  } catch (err) {
    console.error('Supabase fetchDays error:', err);
    return { data: null, error: err.message };
  }
}

export async function submitDayChallenge(dayNumber, githubUrl, linkedinUrl) {
  try {
    const { data: session } = await supabase.auth.getSession();
    const userId = session?.session?.user?.id;

    if (!userId) throw new Error('User is not authenticated');

    const { error: subErr } = await supabase.from('submissions').upsert({
      profile_id: userId,
      day_number: dayNumber,
      github_url: githubUrl,
      linkedin_url: linkedinUrl,
      status: 'completed',
      submitted_at: new Date().toISOString()
    });

    if (subErr) throw subErr;

    // Update profile metrics in Supabase
    const { data: currentProf } = await supabase
      .from('profiles')
      .select('current_streak, total_days_completed, longest_streak')
      .eq('id', userId)
      .maybeSingle();

    if (currentProf) {
      const newStreak = (currentProf.current_streak || 0) + 1;
      const newTotal = (currentProf.total_days_completed || 0) + 1;
      const newLongest = Math.max(currentProf.longest_streak || 0, newStreak);
      await supabase
        .from('profiles')
        .update({
          current_streak: newStreak,
          total_days_completed: newTotal,
          longest_streak: newLongest
        })
        .eq('id', userId);
    }

    // Fetch updated profile
    return await fetchProfile(userId);
  } catch (err) {
    console.error('Supabase submit error:', err);
    return { success: false, error: err.message };
  }
}

export async function authSignUp(email, password, name, track) {
  try {
    if (!supabase) {
      throw new Error('Supabase is not configured. Please check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, track }
      }
    });
    if (error) throw error;

    if (data.user) {
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name: name || 'New Student',
          track: track || 'Web Development',
          current_streak: 0,
          longest_streak: 0,
          freezes_available: 2,
          freezes_used: 0,
          total_days_completed: 0,
          challenge_length: 60
        });
      } catch (pErr) {
        console.warn('Profile creation warning during signup:', pErr);
      }
    }

    return { user: data.user, error: null };
  } catch (err) {
    return { user: null, error: err.message };
  }
}

export async function authSignIn(email, password) {
  try {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) {
      throw error;
    }
    return { user: data.user, error: null };
  } catch (err) {
    return { user: null, error: err.message };
  }
}

export async function authSignInWithGoogle() {
  try {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function authSignOut() {
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export async function getCurrentSessionUser() {
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.user || null;
  } catch (e) {
    return null;
  }
}

// ----------------------------------------------------
// AI & CUSTOM TASKS SERVICES
// ----------------------------------------------------

export async function generateAndFetchTask(dayNumber, track) {
  try {
    let data;
    if (import.meta.env.DEV) {
      const res = await fetch('/functions/v1/generate-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dayNumber, track })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch task locally');
    } else {
      const res = await supabase.functions.invoke('generate-task', {
        body: { dayNumber, track }
      });
      if (res.error) throw res.error;
      data = res.data;
    }
    return { data, error: null };
  } catch (err) {
    console.error('Error generating task:', err);
    return { data: null, error: err.message };
  }
}

export async function saveCustomTask(dayNumber, taskData) {
  try {
    const { data: session } = await supabase.auth.getSession();
    const userId = session?.session?.user?.id;
    if (!userId) throw new Error('User is not authenticated');

    const payload = {
      profile_id: userId,
      day_number: dayNumber,
      task_title: taskData.title,
      task_description: taskData.description,
      checklist: taskData.checklist || [],
      resources: taskData.resources || []
    };

    const { error } = await supabase
      .from('custom_tasks')
      .upsert(payload, { onConflict: 'profile_id, day_number' });

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.error('Error saving custom task:', err);
    return { success: false, error: err.message };
  }
}

export async function resetCustomTask(dayNumber) {
  try {
    const { data: session } = await supabase.auth.getSession();
    const userId = session?.session?.user?.id;
    if (!userId) throw new Error('User is not authenticated');

    const { error } = await supabase
      .from('custom_tasks')
      .delete()
      .eq('profile_id', userId)
      .eq('day_number', dayNumber);

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.error('Error resetting custom task:', err);
    return { success: false, error: err.message };
  }
}

export async function chatWithAB(messages, context) {
  try {
    let data;
    if (import.meta.env.DEV) {
      const res = await fetch('/functions/v1/ab-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, context })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to chat with AB locally');
    } else {
      const res = await supabase.functions.invoke('ab-chat', {
        body: { messages, context }
      });
      if (res.error) throw res.error;
      data = res.data;
    }
    return { data, error: null };
  } catch (err) {
    console.error('Error chatting with AB:', err);
    return { data: null, error: err.message };
  }
}
