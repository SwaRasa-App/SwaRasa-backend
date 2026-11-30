const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../services/store.service');
const { JWT_SECRET } = require('../middlewares/auth.middleware');
const {
  GOOGLE_FIT_SCOPES,
  createOAuth2Client,
  isGoogleOAuthConfigured,
} = require('../config/googleOAuth');

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitizeUser(user) {
  const { password_hash, google_fit_refresh_token, ...safe } = user;
  return safe;
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Email sudah terdaftar.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name,
      email,
      password_hash,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getProfile(req, res) {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function getGoogleAuthUrl(req, res) {
  if (!isGoogleOAuthConfigured()) {
    return res.json({
      configured: false,
      url: null,
      message: 'Google OAuth belum dikonfigurasi; gunakan mode simulasi Aolon Watch.',
    });
  }

  const oauth2Client = createOAuth2Client();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: GOOGLE_FIT_SCOPES,
    state: req.user.id,
  });

  return res.json({ configured: true, url });
}

async function googleAuthCallback(req, res) {
  try {
    const { code, state: userId } = req.query;
    if (!code) {
      return res.status(400).json({ error: 'Kode otorisasi Google tidak ditemukan.' });
    }
    if (!isGoogleOAuthConfigured()) {
      return res.status(400).json({ error: 'Google OAuth belum dikonfigurasi pada server.' });
    }

    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    if (userId && tokens.refresh_token) {
      await store.updateUser(userId, {
        google_fit_refresh_token: tokens.refresh_token,
        google_fit_connected: true,
      });
    }

    return res.json({
      message: 'Google Fit berhasil terhubung ke SwaRasa.',
      connected: true,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function connectGoogleFit(req, res) {
  try {
    const { refreshToken } = req.body;
    const updated = await store.updateUser(req.user.id, {
      google_fit_refresh_token: refreshToken || null,
      google_fit_connected: true,
    });
    return res.json({
      message: 'Koneksi Google Fit diperbarui.',
      user: sanitizeUser(updated),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  register,
  login,
  getProfile,
  getGoogleAuthUrl,
  googleAuthCallback,
  connectGoogleFit,
};
