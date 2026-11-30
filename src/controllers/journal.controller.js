const store = require('../services/store.service');

async function listJournals(req, res) {
  try {
    const journals = await store.getJournals(req.user.id);
    return res.json({ journals });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function createJournal(req, res) {
  try {
    const { moodLabel, moodScore = 4, note } = req.body || {};
    if (!moodLabel || !note) {
      return res.status(400).json({ error: 'Suasana hati dan catatan jurnal wajib diisi.' });
    }

    const latest = await store.getLatestBiometric(req.user.id);
    const journal = await store.insertJournal({
      user_id: req.user.id,
      mood_label: moodLabel,
      mood_score: Number(moodScore),
      note,
      biometric_snapshot_bpm: latest?.bpm || 68,
      biometric_snapshot_hrv: latest?.hrv_sdnn || 48,
    });

    return res.status(201).json({ journal });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listJournals,
  createJournal,
};
