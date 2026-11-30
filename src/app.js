require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { isSupabaseConfigured } = require('./config/supabase');
const { authenticateToken } = require('./middlewares/auth.middleware');
const authController = require('./controllers/auth.controller');
const authRoutes = require('./routes/auth.routes');
const biometricRoutes = require('./routes/biometric.routes');
const interventionRoutes = require('./routes/intervention.routes');
const journalRoutes = require('./routes/journal.routes');
const peerRoutes = require('./routes/peer.routes');
const { startGoogleFitSyncJob } = require('./jobs/syncGoogleFit');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SwaRasa Backend API',
    databaseMode: isSupabaseConfigured ? 'supabase' : 'in-memory-fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.post('/api/google-fit/connect', authenticateToken, authController.connectGoogleFit);
app.use('/api/biometrics', biometricRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/journals', journalRoutes);
app.use('/api/peer', peerRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.` });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SwaRasa Backend berjalan di http://localhost:${PORT}`);
    console.log(
      `Database mode: ${isSupabaseConfigured ? 'Supabase PostgreSQL' : 'In-Memory Fallback (Demo)'}`
    );
    startGoogleFitSyncJob();
  });
}

module.exports = app;
