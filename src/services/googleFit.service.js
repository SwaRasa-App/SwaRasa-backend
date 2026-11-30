const { google } = require('googleapis');
const { createOAuth2Client, isGoogleOAuthConfigured } = require('../config/googleOAuth');

/**
 * Tarik data Heart Rate (BPM) terbaru dari Google Fit REST API.
 * Jika kredensial OAuth belum dikonfigurasi, mengembalikan pembacaan simulasi realistis
 * untuk mendukung pengembangan dan demo lokal.
 */
async function fetchHeartRateFromGoogleFit(refreshToken) {
  if (!isGoogleOAuthConfigured() || !refreshToken) {
    // Simulasi pembacaan sensor smartwatch Aolon via Google Fit
    const simulatedSeries = [66, 68, 70, 67, 69];
    return {
      source: 'simulated_aolon_fit',
      samples: simulatedSeries,
      fetchedAt: new Date().toISOString(),
    };
  }

  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const fitness = google.fitness({ version: 'v1', auth: oauth2Client });
  const nowMs = Date.now();
  const oneHourAgoMs = nowMs - 60 * 60 * 1000;

  const response = await fitness.users.dataset.aggregate({
    userId: 'me',
    requestBody: {
      aggregateBy: [{ dataTypeName: 'com.google.heart_rate.bpm' }],
      bucketByTime: { durationMillis: 60000 },
      startTimeMillis: oneHourAgoMs,
      endTimeMillis: nowMs,
    },
  });

  const samples = [];
  const buckets = response.data?.bucket || [];
  for (const bucket of buckets) {
    for (const dataset of bucket.dataset || []) {
      for (const point of dataset.point || []) {
        const val = point.value?.[0]?.fpVal;
        if (typeof val === 'number') {
          samples.push(Math.round(val));
        }
      }
    }
  }

  return {
    source: 'google_fit_api',
    samples: samples.length > 0 ? samples : [70],
    fetchedAt: new Date().toISOString(),
  };
}

module.exports = {
  fetchHeartRateFromGoogleFit,
};
