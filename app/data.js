// data.js — every figure on Dompet Keluarga lives here, in one place, so the
// pages can never disagree with each other. All amounts are Indonesian
// rupiah. The example household is the Prasetyo family of four in Jakarta;
// the month shown is November 2026.

export const FAMILY = {
  name: 'Keluarga Prasetyo',
  members: 'Ayah, Ibu, dan dua anak',
  city: 'Jakarta',
  month: 'November 2026',
  monthShort: 'Nov 2026',
  incomeSalary: 11000000,
  incomeSide: 1500000,
};

// The plan follows the 50/30/20 rule: half of income for needs, 30% for
// wants, 20% for savings. `planned` is the budget, `spent` is what November
// actually cost so far.
export const CATEGORIES = [
  { group: 'needs', name: 'Sewa rumah', planned: 2500000, spent: 2500000 },
  { group: 'needs', name: 'Belanja dapur', planned: 2000000, spent: 1950000 },
  { group: 'needs', name: 'Listrik & air', planned: 450000, spent: 512000 },
  { group: 'needs', name: 'Internet & pulsa', planned: 300000, spent: 300000 },
  { group: 'needs', name: 'Transport', planned: 600000, spent: 585000 },
  { group: 'needs', name: 'Sekolah anak', planned: 400000, spent: 400000 },
  { group: 'wants', name: 'Makan di luar', planned: 800000, spent: 865000 },
  { group: 'wants', name: 'Hiburan & streaming', planned: 350000, spent: 350000 },
  { group: 'wants', name: 'Pakaian', planned: 500000, spent: 0 },
  { group: 'wants', name: 'Perawatan diri', planned: 400000, spent: 385000 },
  { group: 'wants', name: 'Jalan-jalan', planned: 700000, spent: 700000 },
  { group: 'wants', name: 'Lain-lain', planned: 1000000, spent: 620000 },
  { group: 'savings', name: 'Dana darurat', planned: 1000000, spent: 1000000 },
  { group: 'savings', name: 'DP rumah', planned: 1000000, spent: 1000000 },
  { group: 'savings', name: 'Pendidikan anak', planned: 500000, spent: 500000 },
];

export const GROUPS = {
  needs: { label: 'Kebutuhan', target: 50, color: '#0e7a5f', note: 'Yang wajib dibayar tiap bulan' },
  wants: { label: 'Keinginan', target: 30, color: '#e8a33d', note: 'Yang bikin hidup enak, bisa dikencangkan' },
  savings: { label: 'Tabungan', target: 20, color: '#33628f', note: 'Dibayar ke diri sendiri dulu' },
};

export const MONTHLY_TREND = [
  { month: 'Jun', total: 11200000 },
  { month: 'Jul', total: 11900000 },
  { month: 'Agu', total: 11400000 },
  { month: 'Sep', total: 12100000 },
  { month: 'Okt', total: 11800000 },
  { month: 'Nov', total: 11667000 },
];

export const GOALS = [
  { name: 'Dana darurat', target: 30000000, saved: 18750000, note: '6 bulan biaya hidup keluarga' },
  { name: 'Liburan keluarga', target: 8000000, saved: 5200000, note: 'Bromo & Malang, libur sekolah Juni' },
  { name: 'DP rumah', target: 150000000, saved: 42000000, note: 'Target 2028 — 28% tercapai' },
  { name: 'Pendidikan anak', target: 50000000, saved: 12500000, note: 'Untuk masuk SMP — 25% tercapai' },
];

export const TRANSACTIONS = [
  { date: '25 Nov', desc: 'Belanja mingguan — Super Indo', cat: 'Belanja dapur', amount: 486000 },
  { date: '24 Nov', desc: 'Token listrik PLN', cat: 'Listrik & air', amount: 212000 },
  { date: '23 Nov', desc: 'Makan malam — Warung Sate Pak Hadi', cat: 'Makan di luar', amount: 185000 },
  { date: '22 Nov', desc: 'Bensin motor + tol', cat: 'Transport', amount: 94000 },
  { date: '21 Nov', desc: 'SPP sekolah — November', cat: 'Sekolah anak', amount: 400000 },
  { date: '20 Nov', desc: 'Transfer dana darurat', cat: 'Dana darurat', amount: 1000000 },
  { date: '19 Nov', desc: 'Langganan streaming', cat: 'Hiburan & streaming', amount: 54000 },
  { date: '18 Nov', desc: 'Belanja mingguan — pasar pagi', cat: 'Belanja dapur', amount: 312000 },
  { date: '17 Nov', desc: 'Potong rambut anak', cat: 'Perawatan diri', amount: 75000 },
  { date: '15 Nov', desc: 'Tiket kebun binatang', cat: 'Jalan-jalan', amount: 210000 },
];

export const TIPS = [
  {
    title: 'Bayar diri sendiri dulu',
    body: 'Begitu gajian masuk, pindahkan 20% ke tabungan sebelum belanja apa pun. Yang tersisa itulah anggaran hidupmu — bukan sebaliknya.',
  },
  {
    title: 'Aturan 50/30/20',
    body: 'Maksimal 50% penghasilan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan. Kalau kebutuhanmu di atas 50%, kurangi keinginan dulu, bukan tabungan.',
  },
  {
    title: 'Satu kategori, satu amplop',
    body: 'Pisahkan uang belanja dapur, transport, dan hiburan ke amplop atau rekening terpisah. Kalau amplopnya kosong, kategorinya selesai bulan itu.',
  },
  {
    title: 'Catat dalam 24 jam',
    body: 'Pengeluaran yang dicatat lebih dari sehari setelah terjadi hampir selalu salah ingat — dan biasanya lebih kecil dari aslinya.',
  },
];

export const SITE = {
  name: 'Dompet Keluarga',
  tagline: 'Anggaran rumah tangga yang rapi, tanpa spreadsheet yang menakutkan.',
  about: 'Dompet Keluarga adalah perencana anggaran rumah tangga untuk keluarga Indonesia. Semua angka di situs ini berasal dari satu contoh keluarga — Keluarga Prasetyo di Jakarta — supaya setiap halaman saling cocok. Ubah angkanya di halaman Perencana dan situs ini menghitung ulang semuanya untukmu.',
};
