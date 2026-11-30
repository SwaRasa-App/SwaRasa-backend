# Backend Service — API, Google Fit Sync, Supabase & KNN Engine

Layanan *backend* yang dibangun menggunakan **Node.js** dan **Express.js** untuk menangani autentikasi pengguna, penarikan data biometrik berkala dari *Google Fit API*, klasifikasi tingkat stres berbasis *K-Nearest Neighbor* (KNN), algoritma pencocokan sebaya (*peer matchmaking*), serta integrasi basis data dan pemicu notifikasi *real-time* melalui **Supabase**.

---

## Tech Stack

* **Runtime & Framework:** Node.js, Express.js
* **Database & Realtime Engine:** Supabase (Managed PostgreSQL & Supabase Realtime)
* **Database Client:** `@supabase/supabase-js`
* **Task Scheduler:** `node-cron` (Penarikan data Google Fit secara berkala)
* **Machine Learning:** Kalkulasi Jarak *Euclidean* KNN (`src/services/knn.service.js`)
* **External API:** Google Fit REST API (OAuth 2.0)
* **Security:** JSON Web Token (JWT), `bcryptjs`, `cors`, `helmet`

---

## Struktur Direktori

```text
backend/
├── prisma/
│   └── seed.js                     # Seeder dataset latih KNN & katalog terapi
├── supabase/
│   └── schema.sql                  # Skrip DDL tabel PostgreSQL & publikasi Realtime
├── src/
│   ├── config/
│   │   ├── supabase.js             # Inisialisasi Supabase Client (Service Role)
│   │   └── googleOAuth.js          # Konfigurasi klien Google OAuth 2.0
│   ├── controllers/                # Handler request & response HTTP
│   ├── data/
│   │   └── knnDataset.js           # Dataset latih biometrik (BPM, HRV SDNN/RMSSD)
│   ├── jobs/
│   │   └── syncGoogleFit.js        # Cron job penarikan data BPM berkala
│   ├── middlewares/
│   │   └── auth.middleware.js      # Verifikasi token JWT
│   ├── routes/                     # Definisi endpoint REST API
│   ├── services/
│   │   ├── googleFit.service.js    # Integrasi endpoint Google Fitness API
│   │   ├── knn.service.js          # Ekstraksi fitur HRV/BPM & klasifikasi KNN
│   │   └── matchmaking.service.js  # Algoritma KNN & rule-based peer matching
│   └── app.js                      # Entry point server Express.js
├── .env.example                    # Template variabel lingkungan
└── package.json
```

---

## Konfigurasi Variabel Lingkungan (`.env`)

Salin file `.env.example` menjadi `.env` di dalam direktori `backend/`, lalu sesuaikan kredensial dari **Supabase Dashboard** dan **Google Cloud Console**:

```bash
cp .env.example .env
```

---

## Instalasi & Menjalankan Server

1. Masuk ke direktori `backend` dan pasang seluruh dependensi:
   ```bash
   cd backend
   npm install
   ```
2. **Setup Database di Supabase:**
   * Buka menu **SQL Editor** pada dashboard proyek Supabase Anda.
   * Salin dan jalankan isi skrip dari file `supabase/schema.sql`.
3. Jalankan *seeder* (opsional, untuk mengisi data awal ke Supabase):
   ```bash
   npm run seed
   ```
4. Jalankan *server* dalam mode pengembangan (*development*):
   ```bash
   npm run dev
   ```
   *Server* API akan berjalan pada `http://localhost:5000`.
   > **Mode Demo / Fallback:** Jika kredensial Supabase belum diisi, *server* tetap dapat berjalan dengan *in-memory store* untuk pengujian lokal API dan algoritma KNN.

---

## Ringkasan Endpoint REST API

| Method | Endpoint | Deskripsi | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | Status kesehatan server & mode database | Publik |
| `POST` | `/api/auth/register` | Registrasi akun pengguna baru | Publik |
| `POST` | `/api/auth/login` | Login pengguna & mendapatkan token JWT | Publik |
| `GET` | `/api/auth/google` | URL OAuth 2.0 Google Fit | JWT |
| `GET` | `/api/auth/google/callback` | Callback OAuth 2.0 Google Fit | Publik |
| `POST` | `/api/google-fit/connect` | Menyimpan *refresh token* OAuth Google Fit | JWT |
| `POST` | `/api/biometrics/sync` | Sinkronisasi manual / simulasi pembacaan smartwatch | JWT |
| `POST` | `/api/biometrics/calibrate` | Kalibrasi baseline HRV smartwatch | JWT |
| `GET` | `/api/biometrics/latest` | Mengambil status stres & nilai HRV terkini | JWT |
| `GET` | `/api/biometrics/history` | Mengambil riwayat grafik stres harian/mingguan/bulanan | JWT |
| `GET` | `/api/interventions` | Mengambil daftar latihan pernapasan & audio terapi | JWT |
| `POST` | `/api/interventions/complete` | Mencatat hasil sesi intervensi | JWT |
| `GET` | `/api/journals` | Mengambil riwayat jurnal emosi | JWT |
| `POST` | `/api/journals` | Menyimpan catatan jurnal emosi harian pengguna | JWT |
| `POST` | `/api/peer/match` | Mencari & membuat sesi pasangan teman sebaya (`peer_sessions`) | JWT |
| `GET` | `/api/peer/sessions/:id/messages` | Mengambil riwayat pesan sesi sebaya | JWT |
| `POST` | `/api/peer/sessions/:id/messages` | Mengirim pesan pada sesi sebaya | JWT |
