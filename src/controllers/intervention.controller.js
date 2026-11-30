const store = require('../services/store.service');
const { extractHrvFeatures, classifyStressKNN } = require('../services/knn.service');

async function listInterventions(req, res) {
  try {
    const { category } = req.query;
    const items = await store.getInterventions(category);
    return res.json({ interventions: items });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function completeIntervention(req, res) {
  try {
    const { interventionId, feelsBetter = true, postBpm = 74, postHrvSdnn = 50 } = req.body || {};
    const features = extractHrvFeatures([postBpm], postHrvSdnn);
    const knnResult = classifyStressKNN(features);

    const log = await store.insertBiometricLog({
      user_id: req.user.id,
      bpm: knnResult.bpm,
      hrv_sdnn: knnResult.hrvSdnn,
      hrv_rmssd: knnResult.hrvRmssd,
      stress_score: knnResult.stressScore,
      stress_status: knnResult.stressStatus,
      confidence: knnResult.confidence,
      source: 'post_intervention',
      context_note: `Pasca intervensi (${interventionId || 'pernapasan'})`,
    });

    return res.json({
      message: feelsBetter
        ? 'Kondisi pasca-intervensi tercatat membaik.'
        : 'Disarankan terhubung ke Dukungan Sebaya Anonim.',
      feelsBetter,
      recommendPeerSupport: !feelsBetter,
      postBiometric: log,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listInterventions,
  completeIntervention,
};
