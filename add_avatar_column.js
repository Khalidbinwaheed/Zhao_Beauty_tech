import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rmfzmilcmxcknwzdkkxw.supabase.co';
const supabaseKey = 'sb_secret_rx6FLbMwPKOo_FADehP4_w_nTNGLgdz';

const supabase = createClient(supabaseUrl, supabaseKey);

async function addAvatarColumn() {
  console.log('Attempting to add avatar_url column to profiles table...');
  
  // Note: Supabase JS client doesn't support direct DDL like ALTER TABLE.
  // We usually do this via the SQL Editor, but I can try to use the REST API 
  // if I have the right permissions, or just warn the user.
  // Actually, I can use a Rpc call if one exists, but for now, I will 
  // try to see if I can use a raw fetch to the management API or similar.
  
  // Since I don't have direct SQL execution capability through the SDK,
  // I will provide the SQL for the user to run if my direct attempt fails.
  
  console.log('PLEASE RUN THIS SQL IN YOUR SUPABASE SQL EDITOR:');
  console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;');
  
  // I will also try to verify if it exists by attempting to select it
  const { error } = await supabase.from('profiles').select('avatar_url').limit(1);
  if (error) {
    if (error.message.includes('column "avatar_url" does not exist')) {
      console.log('Verification: Column "avatar_url" IS MISSING.');
    } else {
      console.error('Error checking column:', error.message);
    }
  } else {
    console.log('Verification: Column "avatar_url" ALREADY EXISTS.');
  }
}

addAvatarColumn();
