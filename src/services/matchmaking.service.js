const PEER_POOL = [
  {
    id: 'peer-hari-wiguna',
    alias: 'Hari Wiguna',
    breathRateRpm: 14,
    stressScore: 54,
    stressLevel: 'Sedang',
    topic: 'Beban Kerja & Burnout',
    interests: ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
    online: true,
  },
  {
    id: 'peer-sinta-pratama',
    alias: 'Sinta Pratama',
    breathRateRpm: 15,
    stressScore: 48,
    stressLevel: 'Sedang',
    topic: 'Kecemasan Akademik & Skripsi',
    interests: ['Journaling', 'Mindfulness', 'Mahasiswa/Pekerja'],
    online: true,
  },
  {
    id: 'peer-bagus-arya',
    alias: 'Bagus Arya',
    breathRateRpm: 13,
    stressScore: 28,
    stressLevel: 'Rileks',
    topic: 'Keseimbangan Hidup & Tidur',
    interests: ['Pernapasan 4-7-8', 'Manajemen Waktu', 'Audio Alam'],
    online: true,
  },
];

/**
 * Algoritma pencocokan sebaya berbasis jarak KNN (skor stres) & irisan minat/topik.
 */
function findBestPeerMatch({ stressScore = 50, interests = [], preferredTopic = '', excludeIds = [] }) {
  const candidates = PEER_POOL.filter((p) => !excludeIds.includes(p.id));
  const pool = candidates.length > 0 ? candidates : PEER_POOL;

  const scored = pool.map((peer) => {
    const stressDistance = Math.abs(peer.stressScore - stressScore);
    const stressSimilarity = Math.max(0, 100 - stressDistance * 0.8);

    const sharedInterests = peer.interests.filter((item) => interests.includes(item));
    const interestBonus = sharedInterests.length * 6;
    const topicBonus =
      preferredTopic && peer.topic.toLowerCase().includes(preferredTopic.toLowerCase()) ? 8 : 0;

    const similarityScore = Math.min(
      98,
      Math.max(76, Math.round(stressSimilarity * 0.72 + 18 + interestBonus + topicBonus))
    );

    return {
      ...peer,
      sharedInterests: sharedInterests.length > 0 ? sharedInterests : peer.interests,
      similarityScore,
    };
  });

  scored.sort((a, b) => b.similarityScore - a.similarityScore);
  return scored[0];
}

module.exports = {
  PEER_POOL,
  findBestPeerMatch,
};
