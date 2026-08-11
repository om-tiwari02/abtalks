import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// A simple Vite plugin to mock the Supabase Edge Functions locally
// This avoids needing Docker or a deployed Supabase project for local testing
const localEdgeFunctionsPlugin = (env) => {
  return {
    name: 'local-edge-functions',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/functions/v1/generate-task' && req.method === 'POST') {
          // Read body
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', async () => {
            try {
              const { dayNumber, track } = JSON.parse(body);
              const apiKey = env.GROQ_API_KEY || process.env.GROQ_API_KEY;
              
              if (!apiKey) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: 'GROQ_API_KEY not set in process.env' }));
                return;
              }

              const prompt = `You are a curriculum designer for a 60-day tech challenge. Generate a challenge for Day ${dayNumber} in the "${track}" track. Return ONLY valid JSON matching this structure exactly (no markdown, no backticks, just JSON):
{
  "task_title": "String - specific, buildable in 1 day",
  "task_description": "String - short description of what to build",
  "checklist": ["String", "String", "String"],
  "resources": [
    { "title": "String", "url": "String", "type": "article|video|documentation" }
  ],
  "advice": "String - tip or common mistake"
}`;

              const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${apiKey}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  model: 'llama-3.1-8b-instant',
                  messages: [{ role: 'user', content: prompt }],
                  temperature: 0.7,
                  response_format: { type: "json_object" }
                })
              });
              
              if (!groqRes.ok) throw new Error(await groqRes.text());
              
              const groqData = await groqRes.json();
              const content = JSON.parse(groqData.choices[0].message.content);
              
              // We return it to the frontend which will then cache it via Supabase in production, 
              // but here we just return the generated data directly for testing
              const task = {
                day_number: dayNumber,
                track: track,
                task_title: content.task_title,
                task_description: content.task_description,
                checklist: content.checklist || [],
                resources: content.resources || [],
                advice: content.advice
              };
              
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(task));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.url === '/functions/v1/ab-chat' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', async () => {
            try {
              const { messages, context } = JSON.parse(body);
              const apiKey = env.GROQ_API_KEY || process.env.GROQ_API_KEY;

              const { taskTitle, taskDescription, track } = context || {};
              const systemPrompt = `You are "AB", the official AI assistant for the ABTalks 60-Day Challenge. Your personality is helpful, concise, and focused.
    
CRITICAL RULES - STRICT SCOPE ENFORCEMENT:
You MUST ONLY answer questions related to:
1. The user's current day's task (Task: "${taskTitle}", Track: "${track}", Description: "${taskDescription}").
2. Coding help directly relevant to solving this task.
3. How to write a good GitHub commit for this task.
4. How to write a good LinkedIn proof-of-work post.
5. General navigation and rules of the ABTalks platform.

If the user asks ANY question outside this scope, you MUST explicitly refuse and reply with EXACTLY this message or a close variation:
"I can only help with your ABTalks challenge tasks — let's stick to that!"
Do not apologize. Be firm.`;

              const groqMessages = [{ role: 'system', content: systemPrompt }, ...messages];

              const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${apiKey}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  model: 'llama-3.3-70b-versatile',
                  messages: groqMessages,
                  temperature: 0.5
                })
              });

              if (!groqRes.ok) throw new Error(await groqRes.text());
              
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(await groqRes.json()));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    }
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), localEdgeFunctionsPlugin(env)],
    envPrefix: ['VITE_', 'SUPABASE_'],
    server: {
      port: 3000,
      host: true
    }
  };
});
