-- SwaRasa PostgreSQL Schema for Supabase
-- Jalankan skrip ini pada Supabase Dashboard -> SQL Editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabel Pengguna
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  device_name TEXT DEFAULT 'Aolon Watch',
  device_battery INTEGER DEFAULT 94,
  baseline_hrv_ms NUMERIC(6,2) DEFAULT 50.0,
  baseline_bpm INTEGER DEFAULT 72,
  breath_rate_rpm INTEGER DEFAULT 14,
  interests TEXT[] DEFAULT ARRAY['Mindfulness', 'Manajemen Waktu', 'Mahasiswa/Pekerja'],
  preferred_topic TEXT DEFAULT 'Beban Kerja & Burnout',
  google_fit_refresh_token TEXT,
  google_fit_connected BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Log Biometrik & Hasil Klasifikasi KNN
CREATE TABLE IF NOT EXISTS public.biometric_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  bpm INTEGER NOT NULL,
  hrv_sdnn NUMERIC(6,2) NOT NULL,
  hrv_rmssd NUMERIC(6,2) NOT NULL,
  stress_score INTEGER NOT NULL CHECK (stress_score >= 0 AND stress_score <= 100),
  stress_status TEXT NOT NULL CHECK (stress_status IN ('Rileks', 'Waspada', 'Stres')),
  confidence NUMERIC(5,2) DEFAULT 98.0,
  source TEXT DEFAULT 'google_fit',
  context_note TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Katalog Intervensi & Terapi Stres
CREATE TABLE IF NOT EXISTS public.interventions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('pernapasan', 'audio_alam')),
  description TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  effectiveness NUMERIC(5,2) DEFAULT 94.2,
  phases JSONB,
  audio_url TEXT,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Jurnal Suasana Hati
CREATE TABLE IF NOT EXISTS public.emotion_journals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  mood_label TEXT NOT NULL,
  mood_score INTEGER CHECK (mood_score >= 1 AND mood_score <= 5),
  note TEXT NOT NULL,
  biometric_snapshot_bpm INTEGER,
  biometric_snapshot_hrv NUMERIC(6,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Sesi Dukungan Sebaya Anonim (Peer Support)
CREATE TABLE IF NOT EXISTS public.peer_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  peer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  peer_alias TEXT NOT NULL,
  similarity_score INTEGER NOT NULL,
  stress_level TEXT NOT NULL,
  topic TEXT NOT NULL,
  shared_interests TEXT[] DEFAULT ARRAY[]::TEXT[],
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Pesan Obrolan Sebaya Real-Time
CREATE TABLE IF NOT EXISTS public.peer_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.peer_sessions(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  sender_alias TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indeks untuk performa query
CREATE INDEX IF NOT EXISTS idx_biometric_logs_user_time ON public.biometric_logs(user_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_emotion_journals_user_time ON public.emotion_journals(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_peer_messages_session_time ON public.peer_messages(session_id, created_at ASC);

-- Aktifkan Supabase Realtime untuk pemicu intervensi otomatis & chat sebaya
ALTER PUBLICATION supabase_realtime ADD TABLE public.biometric_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.peer_messages;
