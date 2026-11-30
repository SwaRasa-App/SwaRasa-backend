/**
 * Dataset latih KNN untuk klasifikasi tingkat stres berdasarkan fitur fisiologis:
 * [bpm, hrvSdnn, hrvRmssd]
 * Label: 'Rileks' | 'Waspada' | 'Stres'
 */
const KNN_TRAINING_DATASET = [
  // Zona Rileks (BPM rendah-normal 58-74, HRV tinggi 44-75 ms)
  { bpm: 60, hrvSdnn: 64, hrvRmssd: 60, label: 'Rileks' },
  { bpm: 64, hrvSdnn: 58, hrvRmssd: 55, label: 'Rileks' },
  { bpm: 68, hrvSdnn: 48, hrvRmssd: 46, label: 'Rileks' },
  { bpm: 70, hrvSdnn: 52, hrvRmssd: 50, label: 'Rileks' },
  { bpm: 72, hrvSdnn: 54, hrvRmssd: 51, label: 'Rileks' },
  { bpm: 66, hrvSdnn: 62, hrvRmssd: 58, label: 'Rileks' },
  { bpm: 62, hrvSdnn: 70, hrvRmssd: 65, label: 'Rileks' },
  { bpm: 74, hrvSdnn: 45, hrvRmssd: 43, label: 'Rileks' },

  // Zona Waspada (BPM meningkat 78-92, HRV sedang 31-42 ms)
  { bpm: 80, hrvSdnn: 39, hrvRmssd: 36, label: 'Waspada' },
  { bpm: 84, hrvSdnn: 36, hrvRmssd: 34, label: 'Waspada' },
  { bpm: 86, hrvSdnn: 35, hrvRmssd: 32, label: 'Waspada' },
  { bpm: 88, hrvSdnn: 33, hrvRmssd: 31, label: 'Waspada' },
  { bpm: 90, hrvSdnn: 32, hrvRmssd: 30, label: 'Waspada' },
  { bpm: 82, hrvSdnn: 38, hrvRmssd: 35, label: 'Waspada' },
  { bpm: 78, hrvSdnn: 41, hrvRmssd: 38, label: 'Waspada' },

  // Zona Stres (BPM tinggi >= 94, HRV rendah <= 29 ms)
  { bpm: 96, hrvSdnn: 28, hrvRmssd: 25, label: 'Stres' },
  { bpm: 102, hrvSdnn: 25, hrvRmssd: 22, label: 'Stres' },
  { bpm: 108, hrvSdnn: 22, hrvRmssd: 19, label: 'Stres' },
  { bpm: 112, hrvSdnn: 20, hrvRmssd: 18, label: 'Stres' },
  { bpm: 104, hrvSdnn: 26, hrvRmssd: 24, label: 'Stres' },
  { bpm: 98, hrvSdnn: 29, hrvRmssd: 27, label: 'Stres' },
  { bpm: 115, hrvSdnn: 18, hrvRmssd: 16, label: 'Stres' },
];

module.exports = {
  KNN_TRAINING_DATASET,
};
