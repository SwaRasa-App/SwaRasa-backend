const cron = require('node-cron');
const store = require('../services/store.service');
const { fetchHeartRateFromGoogleFit } = require('../services/googleFit.service');
const { extractHrvFeatures, classifyStressKNN } = require('../services/knn.service');

/**
 * Jalankan sinkronisasi Google Fit berkala setiap 5 menit.
 */
function startGoogleFitSyncJob() {
  const task = cron.schedule('*/5 * * * *', async () => {
    try {
      const user = await store.findUserById(store.DEMO_USER_ID);
      if (!user || !user.google_fit_connected) return;

      const fitData = await fetchHeartRateFromGoogleFit(user.google_fit_refresh_token);
      const features = extractHrvFeatures(fitData.samples);
      const knnResult = classifyStressKNN(features);

      await store.insertBiometricLog({
        user_id: user.id,
        bpm: knnResult.bpm,
        hrv_sdnn: knnResult.hrvSdnn,
        hrv_rmssd: knnResult.hrvRmssd,
        stress_score: knnResult.stressScore,
        stress_status: knnResult.stressStatus,
        confidence: knnResult.confidence,
        source: fitData.source,
        context_note: 'Sinkronisasi otomatis Google Fit',
      });
    } catch (err) {
      console.error('[Cron GoogleFit Sync] Error:', err.message);
    }
  });

  return task;
}

module.exports = {
  startGoogleFitSyncJob,
};
