require('dotenv').config();
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const { DEFAULT_INTERVENTIONS } = require('../services/store.service');

async function seed() {
  if (!isSupabaseConfigured) {
    console.log('Supabase belum dikonfigurasi pada .env. Mode in-memory sudah terisi otomatis.');
    return;
  }

  console.log('Menyemai katalog intervensi ke Supabase...');
  for (const item of DEFAULT_INTERVENTIONS) {
    const { id, ...payload } = item;
    const { error } = await supabase.from('interventions').insert(payload);
    if (error) {
      console.warn(`Lewati ${item.title}:`, error.message);
    }
  }
  console.log('Seed selesai.');
}

seed().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});
