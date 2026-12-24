// Data demo. Semua akun, dosen, dan peminjaman di sini fiktif.
// Ganti DAFTAR_ALAT kalau daftar resmi dari laboran sudah ada, lalu klik "Isi ulang data demo".

const DAFTAR_PENGGUNA = [
  { id: "u1", username: "mhs1", password: "demo123", nama: "Mahasiswa Demo 1", peran: "mahasiswa" },
  { id: "u2", username: "mhs2", password: "demo123", nama: "Mahasiswa Demo 2", peran: "mahasiswa" },
  { id: "u3", username: "laboran", password: "demo123", nama: "Laboran Demo", peran: "laboran" }
];

const DAFTAR_STUDIO = [
  { id: "foto", nama: "Studio foto", singkat: "Foto" },
  { id: "radio", nama: "Studio radio", singkat: "Radio" },
  { id: "tv", nama: "Studio TV", singkat: "TV" },
  { id: "meeting", nama: "Ruang meeting", singkat: "Meeting" }
];

// "rusak" = jumlah unit yang tidak layak pakai.
const DAFTAR_ALAT = [
  { id: "kamera", nama: "Kamera", kategori: "Kamera", jumlah: 3, rusak: 0, kelengkapan: "Baterai, baterai cadangan, kartu memori" },
  { id: "tripod", nama: "Tripod", kategori: "Kamera", jumlah: 2, rusak: 0, kelengkapan: "Dudukan kamera" },
  { id: "lampu", nama: "Lampu LED", kategori: "Lighting", jumlah: 4, rusak: 0, kelengkapan: "Adaptor, stand" },
  { id: "softbox", nama: "Softbox", kategori: "Lighting", jumlah: 2, rusak: 0, kelengkapan: "Kain difusi, stand" },
  { id: "mic", nama: "Mikrofon", kategori: "Perlengkapan lain", jumlah: 3, rusak: 0, kelengkapan: "Kabel" },
  { id: "hdmi", nama: "Kabel HDMI", kategori: "Perlengkapan lain", jumlah: 2, rusak: 0, kelengkapan: "Kabel saja" }
];

// Tanggal contoh dihitung dari hari ini, supaya data demo tidak cepat basi.
function buatDataDemo(waktu) {
  const hari = n => hariKerjaKe(waktu.tanggal, n);
  const pinjam = (id, userId, isi) => Object.assign({
    id, userId, studioId: null, alat: [], lokasi: "Di dalam lab", status: "disetujui",
    mendadak: false, alasan: "", titipSecurity: null, diajukanPada: waktu.tanggal + " 08.00"
  }, isi);

  return {
    versi: 1,
    studio: DAFTAR_STUDIO.map(s => ({ ...s })),
    alat: DAFTAR_ALAT.map(a => ({ ...a })),
    kelas: [
      { id: "k1", matkul: "Teknik Kamera", dosen: "Dosen Demo A", studioId: "tv", tanggal: hari(2), mulai: 10, selesai: 12 },
      { id: "k2", matkul: "Produksi Radio", dosen: "Dosen Demo B", studioId: "radio", tanggal: hari(3), mulai: 13, selesai: 15 }
    ],
    pinjaman: [
      pinjam("P-001", "u1", { studioId: "meeting", alat: [{ alatId: "hdmi", jumlah: 1 }], tanggal: hari(0), mulai: 14, selesai: 15, keperluan: "Rapat produksi" }),
      pinjam("P-002", "u2", { studioId: "radio", tanggal: hari(2), mulai: 10, selesai: 12, keperluan: "Rekaman siniar" }),
      pinjam("P-003", "u2", { alat: [{ alatId: "kamera", jumlah: 2 }], lokasi: "Sekitar kampus", tanggal: hari(2), mulai: 13, selesai: 15, keperluan: "Liputan tugas kelas" }),
      pinjam("P-004", "u2", { studioId: "foto", alat: [{ alatId: "softbox", jumlah: 1 }], tanggal: hari(3), mulai: 9, selesai: 11, keperluan: "Foto produk", status: "diajukan" })
    ],
    cek: [],
    pesan: [],
    nomorPinjaman: 5
  };
}
