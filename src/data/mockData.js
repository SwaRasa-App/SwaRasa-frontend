export const MOCK_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Devara',
  email: 'devara@swarasa.id',
  deviceName: 'Aolon Watch',
  deviceBattery: 94,
  connected: true,
};

export const MOCK_BIOMETRIC = {
  bpm: 68,
  hrv_sdnn: 48,
  hrv_rmssd: 46,
  stress_score: 18,
  stress_status: 'Rileks',
  confidence: 98,
};

export const MOCK_ANALYTICS = {
  harian: [
    { label: 'Pagi', time: '08:00', value: 24, status: 'Rileks', heightPct: 34 },
    { label: 'Siang', time: '13:00', value: 58, status: 'Waspada', heightPct: 58 },
    { label: 'Sore', time: '17:00', value: 88, status: 'Stres', heightPct: 86 },
    { label: 'Malam', time: '21:00', value: 18, status: 'Rileks', heightPct: 28 },
  ],
  mingguan: [
    { label: 'Sen', time: 'Rata2', value: 32, status: 'Rileks', heightPct: 38 },
    { label: 'Sel', time: 'Rata2', value: 48, status: 'Waspada', heightPct: 52 },
    { label: 'Rab', time: 'Rata2', value: 76, status: 'Stres', heightPct: 78 },
    { label: 'Kam', time: 'Rata2', value: 28, status: 'Rileks', heightPct: 34 },
  ],
  bulanan: [
    { label: 'Mgg 1', time: 'Nov', value: 42, status: 'Waspada', heightPct: 48 },
    { label: 'Mgg 2', time: 'Nov', value: 35, status: 'Rileks', heightPct: 40 },
    { label: 'Mgg 3', time: 'Nov', value: 64, status: 'Waspada', heightPct: 65 },
    { label: 'Mgg 4', time: 'Nov', value: 26, status: 'Rileks', heightPct: 32 },
  ],
};

export const MOCK_INTERVENTIONS = [
  {
    id: 'int-box-breathing',
    title: 'Latihan Box Breathing',
    category: 'pernapasan',
    description:
      'Efektif turunkan kortisol tinggi. Redakan stres dalam 4 menit dengan siklus napas 4 fase seimbang.',
    duration_minutes: 4,
    effectiveness: 94.2,
    is_featured: true,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
      { label: 'Hembuskan', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
    ],
  },
  {
    id: 'int-478',
    title: 'Pernapasan 4-7-8',
    category: 'pernapasan',
    description: 'Inhale 4s, tahan 7s, exhale 8s',
    duration_minutes: 5,
    effectiveness: 95.0,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 7 },
      { label: 'Hembuskan', seconds: 8 },
    ],
  },
  {
    id: 'int-box-4444',
    title: 'Box Breathing (4-4-4-4)',
    category: 'pernapasan',
    description: 'Ritme kotak stabil untuk ketenangan mental',
    duration_minutes: 4,
    effectiveness: 94.2,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
      { label: 'Hembuskan', seconds: 4 },
      { label: 'Tahan', seconds: 4 },
    ],
  },
  {
    id: 'int-pranayama',
    title: 'Pranayama Relaksasi',
    category: 'pernapasan',
    description: 'Pernapasan diafragma dalam serta lembut',
    duration_minutes: 7,
    effectiveness: 91.5,
    is_featured: false,
    phases: [
      { label: 'Tarik', seconds: 5 },
      { label: 'Tahan', seconds: 3 },
      { label: 'Hembuskan', seconds: 6 },
    ],
  },
  {
    id: 'int-audio-rain',
    title: 'Hujan Tropis & Kicau Alam',
    category: 'audio_alam',
    description: 'Terapi suara alam binaural untuk menurunkan ketegangan saraf.',
    duration_minutes: 10,
    effectiveness: 89.4,
    is_featured: false,
  },
  {
    id: 'int-audio-ocean',
    title: 'Ombak Tenang Pesisir Bali',
    category: 'audio_alam',
    description: 'Ritme ombak 0.1 Hz selaras dengan frekuensi pernapasan.',
    duration_minutes: 8,
    effectiveness: 90.8,
    is_featured: false,
  },
];

export const MOCK_PEER_MATCH = {
  id: 'peer-hari-wiguna',
  alias: 'Hari Wiguna',
  breathRateRpm: 14,
  similarityScore: 94,
  stressLevel: 'Sedang',
  topic: 'Beban Kerja & Burnout',
  sharedInterests: ['Manajemen Waktu', 'Mindfulness', 'Mahasiswa/Pekerja'],
  online: true,
};
