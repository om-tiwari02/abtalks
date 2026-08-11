import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { corsHeaders } from '../shared/cors.ts';

const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY');

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { dayNumber, track } = await req.json();

    if (!dayNumber || !track) {
      throw new Error('Missing dayNumber or track');
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Check if the task already exists in the database
    const { data: existingDay, error: fetchError } = await supabaseClient
      .from('challenge_days')
      .select('*')
      .eq('day_number', dayNumber)
      .eq('track', track)
      .maybeSingle();

    if (existingDay) {
      return new Response(JSON.stringify(existingDay), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // 2. Generate task via Groq API
    if (!GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set');
    }

    const prompt = `You are a curriculum designer for a 60-day tech challenge. 
Generate a challenge for Day ${dayNumber} in the "${track}" track.
Return ONLY valid JSON matching this structure exactly (no markdown, no backticks, just JSON):
{
  "task_title": "String - specific, buildable in 1 day",
  "task_description": "String - short description of what to build",
  "checklist": ["String", "String", "String"],
  "resources": [
    { "title": "String", "url": "String", "type": "article|video|documentation" }
  ],
  "advice": "String - tip or common mistake"
}`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', // Fast model for task generation
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq API Error:', errText);
      throw new Error('Failed to generate task from Groq');
    }

    const groqData = await response.json();
    const content = JSON.parse(groqData.choices[0].message.content);

    // 3. Save to database
    const newChallengeDay = {
      day_number: dayNumber,
      track: track,
      task_title: content.task_title,
      task_description: content.task_description,
      checklist: content.checklist || [],
      resources: content.resources || []
    };

    const { data: insertedDay, error: insertError } = await supabaseClient
      .from('challenge_days')
      .insert(newChallengeDay)
      .select('*')
      .single();

    if (insertError) {
      // It's possible another request generated and inserted it concurrently.
      // If unique constraint violation occurs, just fetch and return.
      if (insertError.code === '23505') { // postgres unique_violation
        const { data: retryDay } = await supabaseClient
          .from('challenge_days')
          .select('*')
          .eq('day_number', dayNumber)
          .eq('track', track)
          .single();
        return new Response(JSON.stringify(retryDay), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });
      }
      throw insertError;
    }

    // Attach advice to the response even though we don't save it to challenge_days
    // (We could save it, but we follow the schema provided)
    const responseData = { ...insertedDay, advice: content.advice };

    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error(error);
    // Fallback: return a default sensible task
    const fallbackTask = {
      day_number: 0,
      track: 'Fallback',
      task_title: 'Read Documentation',
      task_description: 'We had an issue generating your task. Take this time to review official documentation for your track.',
      checklist: ['Find official docs', 'Read for 30 minutes'],
      resources: [],
      error: error.message
    };
    return new Response(JSON.stringify(fallbackTask), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200, // Return 200 so UI doesn't crash, but handles the fallback
    });
  }
});
