const store = require('../services/store.service');
const { findBestPeerMatch } = require('../services/matchmaking.service');

async function matchPeer(req, res) {
  try {
    const user = await store.findUserById(req.user.id);
    const latest = await store.getLatestBiometric(req.user.id);
    const { excludeIds = [], preferredTopic } = req.body || {};

    const match = findBestPeerMatch({
      stressScore: latest?.stress_score ?? 50,
      interests: user?.interests || ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
      preferredTopic: preferredTopic || user?.preferred_topic || 'Beban Kerja & Burnout',
      excludeIds,
    });

    const session = await store.createPeerSession({
      requester_id: req.user.id,
      peer_id: null,
      peer_alias: match.alias,
      similarity_score: match.similarityScore,
      stress_level: match.stressLevel,
      topic: match.topic,
      shared_interests: match.sharedInterests,
    });

    return res.status(201).json({
      session,
      match: {
        id: match.id,
        alias: match.alias,
        breathRateRpm: match.breathRateRpm,
        similarityScore: match.similarityScore,
        stressLevel: match.stressLevel,
        topic: match.topic,
        sharedInterests: match.sharedInterests,
        online: match.online,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getMessages(req, res) {
  try {
    const { id } = req.params;
    const messages = await store.getPeerMessages(id);
    return res.json({ messages });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function sendMessage(req, res) {
  try {
    const { id } = req.params;
    const { content } = req.body || {};
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    }

    const message = await store.insertPeerMessage({
      session_id: id,
      sender_id: req.user.id,
      sender_alias: 'Anda (Anonim)',
      content: content.trim(),
    });

    return res.status(201).json({ message });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  matchPeer,
  getMessages,
  sendMessage,
};
