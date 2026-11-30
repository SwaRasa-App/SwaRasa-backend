const bcrypt = require('bcryptjs');
const { supabase, isSupabaseConfigured } = require('../config/supabase');

const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';

const DEFAULT_INTERVENTIONS = [
  {
    id: 'int-box-breathing',
    title: 'Latihan Box Breathing',
    category: 'pernapasan',
    description:
      'Efektif turunkan kortisol tinggi. Redakan stres dalam 4 menit dengan siklus napas 4 fase seimbang.',
    duration_minutes: 4,
    effectiveness: 94.2,
    is_featured: true,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
      { label: 'Hembuskan', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
    ],
  },
  {
    id: 'int-478',
    title: 'Pernapasan 4-7-8',
    category: 'pernapasan',
    description: 'Inhale 4s, tahan 7s, exhale 8s. Turunkan ketegangan saraf parasimpatis.',
    duration_minutes: 5,
    effectiveness: 95.0,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 7 },
      { label: 'Hembuskan', seconds: 8 },
    ],
  },
  {
    id: 'int-box-4444',
    title: 'Box Breathing (4-4-4-4)',
    category: 'pernapasan',
    description: 'Ritme kotak stabil untuk ketenangan mental',
    duration_minutes: 4,
    effectiveness: 94.2,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
      { label: 'Hembuskan', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
    ],
  },
  {
    id: 'int-pranayama',
    title: 'Pranayama Relaksasi',
    category: 'pernapasan',
    description: 'Pernapasan diafragma dalam serta lembut',
    duration_minutes: 7,
    effectiveness: 91.5,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 5 },
      { label: 'Tahan', seconds: 3 },
      { label: 'Hembuskan', seconds: 6 },
    ],
  },
  {
    id: 'int-audio-rain',
    title: 'Hujan Tropis & Kicau Alam',
    category: 'audio_alam',
    description: 'Terapi suara alam binaural untuk menurunkan gelombang otak beta berlebih.',
    duration_minutes: 10,
    effectiveness: 89.4,
    is_featured: false,
    audio_url: 'https://assets.swarasa.local/audio/hujan-tropis.mp3',
  },
  {
    id: 'int-audio-ocean',
    title: 'Ombak Tenang Pesisir Bali',
    category: 'audio_alam',
    description: 'Ritme ombak 0.1 Hz yang selaras dengan frekuensi resonansi pernapasan.',
    duration_minutes: 8,
    effectiveness: 90.8,
    is_featured: false,
    audio_url: 'https://assets.swarasa.local/audio/ombak-bali.mp3',
  },
];

// In-memory store untuk mode fallback lokal (jika Supabase belum dikonfigurasi)
const memoryStore = {
  users: [
    {
      id: DEMO_USER_ID,
      name: 'Devara',
      email: 'devara@swarasa.id',
      password_hash: bcrypt.hashSync('swarasa123', 8),
      device_name: 'Aolon Watch',
      device_battery: 94,
      baseline_hrv_ms: 50,
      baseline_bpm: 72,
      breath_rate_rpm: 14,
      interests: ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
      preferred_topic: 'Beban Kerja & Burnout',
      google_fit_refresh_token: null,
      google_fit_connected: true,
      created_at: new Date().toISOString(),
    },
  ],
  biometricLogs: [
    {
      id: 'bio-1',
      user_id: DEMO_USER_ID,
      bpm: 68,
      hrv_sdnn: 48,
      hrv_rmssd: 46,
      stress_score: 18,
      stress_status: 'Rileks',
      confidence: 98,
      source: 'aolon_google_fit',
      context_note: 'Kondisi pagi seimbang',
      recorded_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      id: 'bio-2',
      user_id: DEMO_USER_ID,
      bpm: 74,
      hrv_sdnn: 58,
      hrv_rmssd: 54,
      stress_score: 36,
      stress_status: 'Waspada',
      confidence: 96,
      source: 'aolon_google_fit',
      context_note: 'Aktivitas siang hari',
      recorded_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: 'bio-3',
      user_id: DEMO_USER_ID,
      bpm: 98,
      hrv_sdnn: 29,
      hrv_rmssd: 26,
      stress_score: 88,
      stress_status: 'Stres',
      confidence: 98,
      source: 'aolon_google_fit',
      context_note: 'Lonjakan terdeteksi pukul 17:15 saat rapat kerja (HRV 29 ms)',
      recorded_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ],
  interventions: [...DEFAULT_INTERVENTIONS],
  journals: [
    {
      id: 'jrn-1',
      user_id: DEMO_USER_ID,
      mood_label: 'Tenang',
      mood_score: 5,
      note: 'Setelah latihan napas 4-7-8, pikiran terasa jauh lebih jernih.',
      biometric_snapshot_bpm: 68,
      biometric_snapshot_hrv: 48,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
  ],
  peerSessions: [],
  peerMessages: {},
};

async function findUserByEmail(email) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  return memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

async function findUserById(id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  }
  return memoryStore.users.find((u) => u.id === id) || null;
}

async function createUser(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('users').insert(payload).select().single();
    if (error) throw error;
    return data;
  }
  const user = {
    id: `usr-${Date.now()}`,
    device_name: 'Aolon Watch',
    device_battery: 94,
    baseline_hrv_ms: 50,
    baseline_bpm: 72,
    breath_rate_rpm: 14,
    interests: ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
    preferred_topic: 'Beban Kerja & Burnout',
    google_fit_connected: false,
    created_at: new Date().toISOString(),
    ...payload,
  };
  memoryStore.users.push(user);
  return user;
}

async function updateUser(id, patch) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('users')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const idx = memoryStore.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  memoryStore.users[idx] = { ...memoryStore.users[idx], ...patch, updated_at: new Date().toISOString() };
  return memoryStore.users[idx];
}

async function insertBiometricLog(log) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('biometric_logs').insert(log).select().single();
    if (error) throw error;
    return data;
  }
  const entry = {
    id: `bio-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    recorded_at: new Date().toISOString(),
    ...log,
  };
  memoryStore.biometricLogs.unshift(entry);
  return entry;
}

async function getLatestBiometric(userId) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('biometric_logs')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const logs = memoryStore.biometricLogs
    .filter((l) => l.user_id === userId)
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
  return logs[0] || null;
}

async function getBiometricHistory(userId, limit = 50) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('biometric_logs')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  }
  return memoryStore.biometricLogs
    .filter((l) => l.user_id === userId)
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))
    .slice(0, limit);
}

async function getInterventions(category) {
  if (isSupabaseConfigured) {
    let query = supabase.from('interventions').select('*').order('is_featured', { ascending: false });
    if (category && category !== 'semua') {
      query = query.eq('category', category);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data && data.length > 0 ? data : DEFAULT_INTERVENTIONS;
  }
  if (category && category !== 'semua') {
    return memoryStore.interventions.filter((item) => item.category === category);
  }
  return memoryStore.interventions;
}

async function getJournals(userId) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('emotion_journals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) throw error;
    return data || [];
  }
  return memoryStore.journals
    .filter((j) => j.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

async function insertJournal(journal) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('emotion_journals').insert(journal).select().single();
    if (error) throw error;
    return data;
  }
  const entry = {
    id: `jrn-${Date.now()}`,
    created_at: new Date().toISOString(),
    ...journal,
  };
  memoryStore.journals.unshift(entry);
  return entry;
}

async function createPeerSession(sessionPayload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('peer_sessions')
      .insert(sessionPayload)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const session = {
    id: `peer-${Date.now()}`,
    status: 'active',
    created_at: new Date().toISOString(),
    ...sessionPayload,
  };
  memoryStore.peerSessions.unshift(session);
  memoryStore.peerMessages[session.id] = [
    {
      id: `msg-welcome-${Date.now()}`,
      session_id: session.id,
      sender_id: session.peer_id || 'peer-bot',
      sender_alias: session.peer_alias,
      content: `Halo! Saya ${session.peer_alias}. Saya juga sedang menghadapi ${session.topic.toLowerCase()}. Kamu tidak sendirian, cerita saja pelan-pelan ya.`,
      created_at: new Date().toISOString(),
    },
  ];
  return session;
}

async function getPeerMessages(sessionId) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('peer_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }
  return memoryStore.peerMessages[sessionId] || [];
}

async function insertPeerMessage(messagePayload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('peer_messages')
      .insert(messagePayload)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const msg = {
    id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created_at: new Date().toISOString(),
    ...messagePayload,
  };
  if (!memoryStore.peerMessages[messagePayload.session_id]) {
    memoryStore.peerMessages[messagePayload.session_id] = [];
  }
  memoryStore.peerMessages[messagePayload.session_id].push(msg);
  return msg;
}

module.exports = {
  DEMO_USER_ID,
  DEFAULT_INTERVENTIONS,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  insertBiometricLog,
  getLatestBiometric,
  getBiometricHistory,
  getInterventions,
  getJournals,
  insertJournal,
  createPeerSession,
  getPeerMessages,
  insertPeerMessage,
};
