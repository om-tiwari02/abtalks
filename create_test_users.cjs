const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: 'c:/Users/hp/OneDrive/Desktop/abtalks/.env' });

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function run() {
  console.log('Creating Test User 1...');
  const { data: user1, error: err1 } = await supabaseAdmin.auth.admin.createUser({
    email: 'real_test1@example.com',
    password: 'password123',
    email_confirm: true,
    user_metadata: { name: 'Test User One', track: 'Web Development' }
  });
  if (err1) console.error('Error user 1:', err1.message);
  else console.log('Created user 1:', user1.user.id);

  console.log('Creating Test User 2...');
  const { data: user2, error: err2 } = await supabaseAdmin.auth.admin.createUser({
    email: 'real_test2@example.com',
    password: 'password123',
    email_confirm: true,
    user_metadata: { name: 'Test User Two', track: 'AI / Machine Learning' }
  });
  if (err2) console.error('Error user 2:', err2.message);
  else console.log('Created user 2:', user2.user.id);
}

run();
