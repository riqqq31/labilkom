// Penyimpanan di browser dan semua perubahan data.
// Setiap perubahan membaca data terbaru dulu, supaya dua tab yang terbuka tidak saling menimpa.

const KUNCI_DATA = "peminjaman-lab-ilkom";
const KUNCI_SIMULASI = "peminjaman-lab-ilkom-simulasi";
const KUNCI_SESI = "peminjaman-lab-ilkom-sesi";
const KUNCI_DRAF = "peminjaman-lab-ilkom-draf";

// Cadangan di memori kalau browser memblokir penyimpanan.
let penyimpananTetap = true;
function bukaKotak(nama) {
  try {
    const k = window[nama];
    k.setItem("uji-simpan", "1");
    k.removeItem("uji-simpan");
    return k;
  } catch (e) {
    penyimpananTetap = false;
    const isi = {};
    return { getItem: x => (x in isi ? isi[x] : null), setItem: (x, v) => { isi[x] = v; }, removeItem: x => { delete isi[x]; } };
  }
}
const kotakData = bukaKotak("localStorage");
// Sesi login dipisah per tab, jadi mahasiswa dan laboran bisa dibuka berdampingan.
const kotakSesi = bukaKotak("sessionStorage");

// ---------- Waktu ----------
function ambilSimulasi() {
  return kotakData.getItem(KUNCI_SIMULASI);
}
function aturSimulasi(nilai) {
  if (nilai) kotakData.setItem(KUNCI_SIMULASI, nilai);
  else kotakData.removeItem(KUNCI_SIMULASI);
}
function waktuSekarang() {
  const simulasi = ambilSimulasi();
  const d = simulasi ? new Date(simulasi) : new Date();
  return { tanggal: dariDate(d), jam: d.getHours() + d.getMinutes() / 60, teks: String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0") };
}
function capWaktu() {
  const w = waktuSekarang();
  return w.tanggal + " " + w.teks;
}

// ---------- Baca dan tulis ----------
function muatData() {
  try {
    const data = JSON.parse(kotakData.getItem(KUNCI_DATA));
    if (data && data.versi === 1) return data;
  } catch (e) { /* data rusak: buat ulang di bawah */ }
  return isiUlangDataDemo();
}
function simpanData(data) {
  kotakData.setItem(KUNCI_DATA, JSON.stringify(data));
}
function isiUlangDataDemo() {
  const data = buatDataDemo(waktuSekarang());
  simpanData(data);
  return data;
}

// ---------- Login ----------
function masuk(username, password) {
  const u = DAFTAR_PENGGUNA.find(x => x.username === username.trim().toLowerCase() && x.password === password);
  if (u) kotakSesi.setItem(KUNCI_SESI, u.id);
  return u || null;
}
function keluar() {
  kotakSesi.removeItem(KUNCI_SESI);
  kotakSesi.removeItem(KUNCI_DRAF);
}
function penggunaAktif() {
  return DAFTAR_PENGGUNA.find(u => u.id === kotakSesi.getItem(KUNCI_SESI)) || null;
}

// ---------- Draf pengajuan ----------
// Isian yang belum dikirim tetap ada kalau halaman dimuat ulang. Hilang saat logout atau tab ditutup.
function simpanDraf(userId, draf) {
  kotakSesi.setItem(KUNCI_DRAF, JSON.stringify({ userId, draf }));
}
function muatDraf(userId) {
  try {
    const x = JSON.parse(kotakSesi.getItem(KUNCI_DRAF));
    return x && x.userId === userId ? x.draf : null;
  } catch (e) { return null; }
}

// ---------- Perubahan data ----------
// Semua fungsi di bawah mengembalikan daftar kesalahan. Daftar kosong berarti berhasil.
function ringkasPinjaman(data, p) {
  const isi = [];
  if (p.studioId) isi.push(data.studio.find(s => s.id === p.studioId).nama);
  p.alat.forEach(x => isi.push(data.alat.find(a => a.id === x.alatId).nama + " ×" + x.jumlah));
  return isi.join(", ");
}
function kirimPesan(data, p, judul, tambahan) {
  data.pesan.unshift({
    id: "M" + Date.now() + "-" + p.id, userId: p.userId, pinjamanId: p.id, judul,
    isi: formatTanggal(p.tanggal) + ", " + formatJam(p) + ". " + ringkasPinjaman(data, p) + "." + (tambahan ? " " + tambahan : ""),
    pada: capWaktu(), dibaca: false
  });
}

function ajukanPinjaman(isi, userId) {
  const data = muatData();
  const waktu = waktuSekarang();
  const salah = periksaPengajuan(data, isi, waktu);
  if (salah.length) return { salah };
  const p = {
    id: "P-" + String(data.nomorPinjaman++).padStart(3, "0"), userId,
    studioId: isi.studioId || null, alat: isi.alat.map(x => ({ ...x })),
    tanggal: isi.tanggal, mulai: isi.mulai, selesai: isi.selesai,
    keperluan: isi.keperluan.trim(), lokasi: isi.alat.length ? isi.lokasi : "Di dalam lab",
    status: "diajukan", mendadak: apakahMendadak(isi.tanggal, waktu), alasan: "", titipSecurity: null, diajukanPada: capWaktu()
  };
  data.pinjaman.push(p);
  simpanData(data);
  return { salah: [], pinjaman: p };
}

function ubahPinjaman(id, statusAwal, ubah) {
  const data = muatData();
  const p = data.pinjaman.find(x => x.id === id);
  if (!p || !statusAwal.includes(p.status)) return ["Status peminjaman ini sudah berubah. Muat ulang halaman."];
  const salah = ubah(p, data, waktuSekarang()) || [];
  if (!salah.length) simpanData(data);
  return salah;
}
function setujuiPinjaman(id) {
  return ubahPinjaman(id, ["diajukan"], (p, data, waktu) => {
    if (p.tanggal < waktu.tanggal || (p.tanggal === waktu.tanggal && p.selesai <= waktu.jam)) return ["Waktu peminjaman sudah lewat. Tolak pengajuan ini."];
    const salah = periksaKetersediaan(data, p);
    if (salah.length) return salah;
    p.status = "disetujui";
    kirimPesan(data, p, "Pengajuan " + p.id + " disetujui", "Datang sesuai jam yang dipilih.");
  });
}
function tolakPinjaman(id, alasan) {
  if (!alasan.trim()) return ["Tulis alasan penolakan."];
  return ubahPinjaman(id, ["diajukan"], (p, data) => {
    p.status = "ditolak";
    p.alasan = alasan.trim();
    kirimPesan(data, p, "Pengajuan " + p.id + " ditolak", "Alasan: " + p.alasan);
  });
}
function batalkanPinjaman(id, userId) {
  return ubahPinjaman(id, ["diajukan", "disetujui"], (p, data, waktu) => {
    if (p.userId !== userId) return ["Peminjaman ini bukan milikmu."];
    if (p.tanggal < waktu.tanggal || (p.tanggal === waktu.tanggal && p.mulai <= waktu.jam)) return ["Jam peminjaman sudah mulai, jadi tidak bisa dibatalkan."];
    p.status = "batal";
  });
}
function hanguskanPinjaman(id) {
  return ubahPinjaman(id, ["disetujui"], (p, data, waktu) => {
    if (!sudahMulai(p, waktu)) return ["Belum masuk jam mulai."];
    p.status = "hangus";
    kirimPesan(data, p, "Peminjaman " + p.id + " hangus", "Peminjam tidak datang pada jam yang dipilih.");
  });
}
function sudahMulai(p, waktu) {
  return p.tanggal < waktu.tanggal || (p.tanggal === waktu.tanggal && p.mulai <= waktu.jam);
}
function sudahSelesai(p, waktu) {
  return p.tanggal < waktu.tanggal || (p.tanggal === waktu.tanggal && p.selesai <= waktu.jam);
}

// hasilCek: [{ alatId | studioId, kondisi, unitRusak, catatan }]
function simpanCek(data, jenis, pinjamanId, hasilCek) {
  hasilCek.forEach(h => data.cek.unshift({ id: "C" + (data.cek.length + 1), jenis, pinjamanId, pada: capWaktu(), ...h }));
}
// Unit layak yang masih ada di lab saat ini.
function layakDiLab(data, alatId, abaikanId) {
  const alat = data.alat.find(a => a.id === alatId);
  return alat.jumlah - alat.rusak - unitDiLuar(data, alatId, abaikanId);
}
function catatPengambilan(id, hasilCek) {
  return ubahPinjaman(id, ["disetujui"], (p, data, waktu) => {
    if (p.tanggal !== waktu.tanggal) return ["Pengambilan hanya bisa dicatat pada tanggal peminjaman."];
    // Sebelum jam mulai, stoknya masih dihitung tersedia untuk peminjam lain.
    if (!sudahMulai(p, waktu)) return ["Pengambilan baru bisa dicatat mulai pukul " + jamTeks(p.mulai) + "."];
    // Alat bisa saja masih di luar karena peminjam sebelumnya terlambat, atau baru ditandai rusak.
    const kurang = p.alat.filter(x => stokPadaRentang(data, x.alatId, p, p.id).sisa < x.jumlah || layakDiLab(data, x.alatId, p.id) < x.jumlah);
    if (kurang.length) return kurang.map(x => data.alat.find(a => a.id === x.alatId).nama + " belum tersedia cukup. Cek alat yang belum kembali atau rusak.");
    simpanCek(data, "ambil", p.id, hasilCek);
    p.status = "dipakai";
  });
}
function tandaiTerlambat(id) {
  return ubahPinjaman(id, ["dipakai"], (p, data, waktu) => {
    if (!sudahSelesai(p, waktu)) return ["Jam selesai belum lewat."];
    p.status = "terlambat";
    kirimPesan(data, p, "Peminjaman " + p.id + " terlambat kembali", "Segera hubungi laboran.");
  });
}
function titipKeSecurity(id) {
  return ubahPinjaman(id, ["terlambat"], p => { p.titipSecurity = capWaktu(); });
}
function catatPengembalian(id, hasilCek) {
  return ubahPinjaman(id, ["dipakai", "terlambat"], (p, data) => {
    const salah = [];
    hasilCek.forEach(h => {
      const x = p.alat.find(y => y.alatId === h.alatId);
      if (x && h.kondisi === "Rusak" && !(Number.isInteger(h.unitRusak) && h.unitRusak >= 1 && h.unitRusak <= x.jumlah)) salah.push("Unit rusak harus antara 1 dan " + x.jumlah + ".");
    });
    if (salah.length) return salah;
    hasilCek.forEach(h => {
      const alat = data.alat.find(a => a.id === h.alatId);
      if (alat && h.kondisi === "Rusak") alat.rusak = Math.min(alat.jumlah, alat.rusak + h.unitRusak);
    });
    simpanCek(data, "kembali", p.id, hasilCek);
    p.status = "selesai";
  });
}
function catatCekRutin(alatId, unitRusak, catatan) {
  const data = muatData();
  const alat = data.alat.find(a => a.id === alatId);
  if (!Number.isInteger(unitRusak) || unitRusak < 0 || unitRusak > alat.jumlah) return ["Unit rusak harus antara 0 dan " + alat.jumlah + "."];
  alat.rusak = unitRusak;
  simpanCek(data, "rutin", null, [{ alatId, kondisi: unitRusak ? "Rusak" : "Baik", unitRusak, catatan: catatan.trim() }]);
  simpanData(data);
  return [];
}

// Mengembalikan { salah, tergeser }. Kalau ada yang tergeser dan belum dikonfirmasi, data belum disimpan.
function simpanKelas(isi, sudahKonfirmasi) {
  const data = muatData();
  const awal = [];
  if (!isi.matkul.trim()) awal.push(salahDi("matkul", "Isi nama mata kuliah."));
  if (!isi.dosen.trim()) awal.push(salahDi("dosen", "Isi nama dosen."));
  if (!isi.tanggal) awal.push(salahDi("tanggal", "Pilih tanggal dulu."));
  if (!Number.isInteger(isi.minggu) || isi.minggu < 1 || isi.minggu > 16) awal.push(salahDi("minggu", "Jumlah pertemuan antara 1 dan 16."));
  if (awal.length) return { salah: awal, tergeser: [] };
  const sesi = [];
  for (let i = 0; i < isi.minggu; i++) {
    sesi.push({ id: "k" + Date.now() + "-" + i, matkul: isi.matkul.trim(), dosen: isi.dosen.trim(), studioId: isi.studioId,
      tanggal: tambahHari(isi.tanggal, 7 * i), mulai: isi.mulai, selesai: isi.selesai });
  }
  const hasil = periksaKelas(data, sesi, waktuSekarang());
  if (hasil.salah.length || (hasil.tergeser.length && !sudahKonfirmasi)) return hasil;
  hasil.tergeser.forEach(p => {
    p.status = "tergeser";
    kirimPesan(data, p, "Peminjaman " + p.id + " tergeser praktik kelas", "Silakan ajukan lagi di jam lain.");
  });
  data.kelas.push(...sesi);
  simpanData(data);
  return { ...hasil, tersimpan: true };
}
function hapusKelas(id) {
  const data = muatData();
  data.kelas = data.kelas.filter(k => k.id !== id);
  simpanData(data);
}
function tandaiPesanDibaca(userId) {
  const data = muatData();
  data.pesan.forEach(m => { if (m.userId === userId) m.dibaca = true; });
  simpanData(data);
}
