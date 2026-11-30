const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../src/app');
const { classifyStressKNN, extractHrvFeatures } = require('../src/services/knn.service');
const { findBestPeerMatch } = require('../src/services/matchmaking.service');

function requestJson(server, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body ? JSON.stringify(body) : null;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('KNN classifier detects Rileks, Waspada, and Stres accurately', () => {
  const rileks = classifyStressKNN({ bpm: 68, hrvSdnn: 48, hrvRmssd: 46 });
  assert.equal(rileks.stressStatus, 'Rileks');

  const waspada = classifyStressKNN({ bpm: 84, hrvSdnn: 36, hrvRmssd: 34 });
  assert.equal(waspada.stressStatus, 'Waspada');

  const stres = classifyStressKNN({ bpm: 105, hrvSdnn: 24, hrvRmssd: 21 });
  assert.equal(stres.stressStatus, 'Stres');
});

test('HRV feature extraction computes valid BPM and SDNN/RMSSD', () => {
  const features = extractHrvFeatures([68, 70, 66, 72, 69]);
  assert.ok(features.bpm >= 66 && features.bpm <= 72);
  assert.ok(features.hrvSdnn > 0);
  assert.ok(features.hrvRmssd > 0);
});

test('Peer matchmaking returns highest similarity peer and supports excluding previous peer', () => {
  const first = findBestPeerMatch({
    stressScore: 54,
    interests: ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
    preferredTopic: 'Beban Kerja & Burnout',
  });
  assert.equal(first.alias, 'Hari Wiguna');
  assert.ok(first.similarityScore >= 85);

  const second = findBestPeerMatch({
    stressScore: 54,
    interests: ['Mindfulness'],
    excludeIds: [first.id],
  });
  assert.notEqual(second.id, first.id);
});

test('Backend REST API end-to-end flow (health, auth, biometrics, interventions, journals, peer)', async () => {
  const server = app.listen(0);
  try {
    const health = await requestJson(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const login = await requestJson(server, 'POST', '/api/auth/login', {
      email: 'devara@swarasa.id',
      password: 'swarasa123',
    });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);
    const token = login.body.token;

    const latest = await requestJson(server, 'GET', '/api/biometrics/latest', null, token);
    assert.equal(latest.status, 200);
    assert.equal(latest.body.device.name, 'Aolon Watch');

    const syncStress = await requestJson(
      server,
      'POST',
      '/api/biometrics/sync',
      { bpmSamples: [106, 108, 104], hrvSdnn: 24, contextNote: 'Tes lonjakan' },
      token
    );
    assert.equal(syncStress.status, 201);
    assert.equal(syncStress.body.log.stress_status, 'Stres');
    assert.equal(syncStress.body.triggerIntervention, true);

    const interventions = await requestJson(server, 'GET', '/api/interventions', null, token);
    assert.equal(interventions.status, 200);
    assert.ok(interventions.body.interventions.length >= 4);

    const journal = await requestJson(
      server,
      'POST',
      '/api/journals',
      { moodLabel: 'Tenang', moodScore: 5, note: 'Lebih lega setelah napas 4-7-8' },
      token
    );
    assert.equal(journal.status, 201);
    assert.equal(journal.body.journal.mood_label, 'Tenang');

    const peerMatch = await requestJson(server, 'POST', '/api/peer/match', {}, token);
    assert.equal(peerMatch.status, 201);
    assert.ok(peerMatch.body.session.id);

    const msg = await requestJson(
      server,
      'POST',
      `/api/peer/sessions/${peerMatch.body.session.id}/messages`,
      { content: 'Halo, terima kasih sudah mendengarkan.' },
      token
    );
    assert.equal(msg.status, 201);
  } finally {
    server.close();
  }
});
