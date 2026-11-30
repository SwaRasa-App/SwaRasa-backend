const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseServiceKey) &&
  !supabaseUrl.includes('[PROJECT-REF]') &&
  !supabaseServiceKey.includes('your-supabase-service-role-key');

let supabase = null;

if (isSupabaseConfigured) {
  supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

module.exports = {
  supabase,
  isSupabaseConfigured,
};
