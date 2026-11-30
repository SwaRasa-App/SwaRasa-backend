const store = require('../services/store.service');
const { extractHrvFeatures, classifyStressKNN } = require('../services/knn.service');
const { fetchHeartRateFromGoogleFit } = require('../services/googleFit.service');

async function getLatest(req, res) {
  try {
    const latest = await store.getLatestBiometric(req.user.id);
    const user = await store.findUserById(req.user.id);
    return res.json({
      latest,
      device: {
        name: user?.device_name || 'Aolon Watch',
        battery: user?.device_battery ?? 94,
        connected: user?.google_fit_connected ?? true,
        baselineHrvMs: user?.baseline_hrv_ms ?? 50,
        baselineBpm: user?.baseline_bpm ?? 72,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getHistory(req, res) {
  try {
    const { range = 'harian' } = req.query;
    const logs = await store.getBiometricHistory(req.user.id, 60);

    const avgHrv =
      logs.length > 0
        ? Math.round(logs.reduce((acc, l) => acc + Number(l.hrv_sdnn), 0) / logs.length)
        : 52;
    const relaxedCount = logs.filter((l) => l.stress_status === 'Rileks').length;
    const relaxPercentage = logs.length > 0 ? Math.round((relaxedCount / logs.length) * 100) : 75;

    return res.json({
      range,
      logs,
      summary: {
        averageHrvMs: avgHrv,
        relaxPercentage,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function syncBiometric(req, res) {
  try {
    const user = await store.findUserById(req.user.id);
    const { bpmSamples, hrvSdnn, contextNote } = req.body || {};

    let samples = bpmSamples;
    let source = 'manual_sync';

    if (!Array.isArray(samples) || samples.length === 0) {
      const fitData = await fetchHeartRateFromGoogleFit(user?.google_fit_refresh_token);
      samples = fitData.samples;
      source = fitData.source;
    }

    const features = extractHrvFeatures(samples, hrvSdnn ?? null);
    const knnResult = classifyStressKNN(features);

    const saved = await store.insertBiometricLog({
      user_id: req.user.id,
      bpm: knnResult.bpm,
      hrv_sdnn: knnResult.hrvSdnn,
      hrv_rmssd: knnResult.hrvRmssd,
      stress_score: knnResult.stressScore,
      stress_status: knnResult.stressStatus,
      confidence: knnResult.confidence,
      source,
      context_note: contextNote || null,
    });

    return res.status(201).json({
      log: saved,
      classification: knnResult,
      triggerIntervention: saved.stress_status === 'Stres',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function calibrateBaseline(req, res) {
  try {
    const { baselineBpm = 72, baselineHrvMs = 52, breathRateRpm = 14 } = req.body || {};
    const updated = await store.updateUser(req.user.id, {
      baseline_bpm: Number(baselineBpm),
      baseline_hrv_ms: Number(baselineHrvMs),
      breath_rate_rpm: Number(breathRateRpm),
    });

    return res.json({
      message: 'Kalibrasi baseline smartwatch berhasil disimpan.',
      baseline: {
        bpm: updated.baseline_bpm,
        hrvMs: updated.baseline_hrv_ms,
        breathRateRpm: updated.breath_rate_rpm,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getLatest,
  getHistory,
  syncBiometric,
  calibrateBaseline,
};
