// Aturan peminjaman. File ini tidak menyentuh tampilan, jadi logikanya bisa dibaca dan diuji sendiri.

const JAM_BUKA = 9;
const JAM_TUTUP = 16;
const BATAS_HARI_MENDADAK = 2; // kurang dari H-2 diberi tanda "mendadak"

// Status yang masih memakai slot studio dan stok alat.
const STATUS_MENGUNCI = ["diajukan", "disetujui", "dipakai", "terlambat"];

// ---------- Tanggal ----------
function keDate(tanggal) {
  const [t, b, h] = tanggal.split("-").map(Number);
  return new Date(t, b - 1, h, 12);
}
function dariDate(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
function tambahHari(tanggal, n) {
  const d = keDate(tanggal);
  d.setDate(d.getDate() + n);
  return dariDate(d);
}
function selisihHari(dari, ke) {
  return Math.round((keDate(ke) - keDate(dari)) / 86400000);
}
function hariKerja(tanggal) {
  const h = keDate(tanggal).getDay();
  return h >= 1 && h <= 5;
}
// n = 0 berarti hari ini, atau hari kerja berikutnya kalau hari ini libur.
function hariKerjaKe(tanggal, n) {
  let t = tanggal;
  while (!hariKerja(t)) t = tambahHari(t, 1);
  for (let i = 0; i < n; i++) {
    do { t = tambahHari(t, 1); } while (!hariKerja(t));
  }
  return t;
}

// ---------- Bentrok studio ----------
function bertumpuk(a, b) {
  return a.tanggal === b.tanggal && a.mulai < b.selesai && b.mulai < a.selesai;
}
function kelasDiSlot(data, studioId, slot) {
  return data.kelas.filter(k => k.studioId === studioId && bertumpuk(k, slot));
}
function pinjamanDiSlot(data, studioId, slot) {
  return data.pinjaman.filter(p =>
    p.studioId === studioId && STATUS_MENGUNCI.includes(p.status) && p.id !== slot.id && bertumpuk(p, slot));
}

// Jumlah slot satu jam yang masih bisa dipinjam pada satu hari, untuk semua studio.
function slotKosong(data, tanggal, waktu) {
  let n = 0;
  data.studio.forEach(s => {
    for (let jam = JAM_BUKA; jam < JAM_TUTUP; jam++) {
      const slot = { tanggal, mulai: jam, selesai: jam + 1 };
      const lewat = tanggal < waktu.tanggal || (tanggal === waktu.tanggal && jam < waktu.jam);
      if (!lewat && !kelasDiSlot(data, s.id, slot).length && !pinjamanDiSlot(data, s.id, slot).length) n++;
    }
  });
  return n;
}

// ---------- Stok alat ----------
// Alat yang terlambat kembali dianggap masih di luar sampai laboran mencatat pengembaliannya.
function alatSedangKeluar(p, tanggal, jam) {
  if (!STATUS_MENGUNCI.includes(p.status)) return false;
  if (p.status === "terlambat") return tanggal > p.tanggal || (tanggal === p.tanggal && jam >= p.mulai);
  return p.tanggal === tanggal && jam >= p.mulai && jam < p.selesai;
}
function stokPadaJam(data, alatId, tanggal, jam, abaikanId) {
  const alat = data.alat.find(a => a.id === alatId);
  const hasil = { layak: alat.jumlah - alat.rusak, diajukan: 0, dipinjam: 0 };
  data.pinjaman.forEach(p => {
    if (p.id === abaikanId || !alatSedangKeluar(p, tanggal, jam)) return;
    const baris = p.alat.find(x => x.alatId === alatId);
    if (baris) hasil[p.status === "diajukan" ? "diajukan" : "dipinjam"] += baris.jumlah;
  });
  hasil.sisa = hasil.layak - hasil.diajukan - hasil.dipinjam;
  return hasil;
}
// Unit yang benar-benar sudah diserahkan dan belum dicatat kembali, tanpa melihat jam pinjamnya.
function unitDiLuar(data, alatId, abaikanId) {
  return data.pinjaman.reduce((n, p) => {
    if (p.id === abaikanId || !["dipakai", "terlambat"].includes(p.status)) return n;
    const baris = p.alat.find(x => x.alatId === alatId);
    return n + (baris ? baris.jumlah : 0);
  }, 0);
}
// Untuk rentang beberapa jam, yang dipakai adalah jam dengan sisa paling sedikit.
function stokPadaRentang(data, alatId, slot, abaikanId) {
  let paling = null;
  for (let jam = slot.mulai; jam < slot.selesai; jam++) {
    const s = stokPadaJam(data, alatId, slot.tanggal, jam, abaikanId);
    if (!paling || s.sisa < paling.sisa) paling = s;
  }
  return paling || stokPadaJam(data, alatId, slot.tanggal, slot.mulai, abaikanId);
}

// ---------- Pemeriksaan pengajuan ----------
// Kesalahan disimpan sebagai { bidang, pesan } supaya tampilan tahu isian mana yang harus ditandai.
function salahDi(bidang, pesan) {
  return { bidang, pesan };
}
function periksaWaktu(slot, waktu) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slot.tanggal || "")) return [salahDi("tanggal", "Pilih tanggal dulu.")];
  const salah = [];
  if (!hariKerja(slot.tanggal)) salah.push(salahDi("tanggal", "Lab hanya melayani hari Senin sampai Jumat."));
  if (slot.selesai <= slot.mulai) salah.push(salahDi("selesai", "Jam selesai harus setelah jam mulai."));
  if (slot.mulai < JAM_BUKA || slot.selesai > JAM_TUTUP) salah.push(salahDi("mulai", "Jam layanan lab 09.00 sampai 16.00."));
  if (slot.tanggal < waktu.tanggal || (slot.tanggal === waktu.tanggal && slot.mulai < waktu.jam)) salah.push(salahDi("tanggal", "Waktu yang dipilih sudah lewat."));
  return salah;
}
function periksaPengajuan(data, isi, waktu) {
  const salah = periksaWaktu(isi, waktu);
  if (!isi.studioId && !isi.alat.length) salah.push(salahDi("studio", "Pilih studio, alat, atau keduanya."));
  if (!isi.keperluan.trim()) salah.push(salahDi("keperluan", "Isi keperluan peminjaman."));
  if (periksaWaktu(isi, waktu).length) return salah;
  return salah.concat(periksaKetersediaan(data, isi));
}
function periksaKetersediaan(data, isi) {
  const salah = [];
  if (isi.studioId) {
    const nama = data.studio.find(s => s.id === isi.studioId).nama;
    if (kelasDiSlot(data, isi.studioId, isi).length) salah.push(salahDi("studio", nama + " dipakai praktik kelas pada jam itu. Pilih jam atau studio lain."));
    else if (pinjamanDiSlot(data, isi.studioId, isi).length) salah.push(salahDi("studio", nama + " sudah terisi pada jam itu. Pilih jam atau studio lain."));
  }
  isi.alat.forEach(x => {
    const alat = data.alat.find(a => a.id === x.alatId);
    const sisa = Math.max(0, stokPadaRentang(data, x.alatId, isi, isi.id).sisa);
    if (!Number.isInteger(x.jumlah) || x.jumlah < 1) salah.push(salahDi("alat-" + x.alatId, "Jumlah " + alat.nama + " harus angka bulat."));
    else if (x.jumlah > sisa) salah.push(salahDi("alat-" + x.alatId, alat.nama + " tersisa " + sisa + " pada jam itu, tetapi diminta " + x.jumlah + "."));
  });
  return salah;
}
function apakahMendadak(tanggal, waktu) {
  return selisihHari(waktu.tanggal, tanggal) < BATAS_HARI_MENDADAK;
}

// ---------- Jadwal kelas ----------
// Kelas didahulukan. Peminjaman yang bertumpuk dikembalikan di "tergeser".
function periksaKelas(data, sesi, waktu) {
  const salah = [];
  const tergeser = [];
  const tambah = s => { if (!salah.some(x => x.pesan === s.pesan)) salah.push(s); };
  sesi.forEach(s => {
    periksaWaktu(s, waktu).forEach(tambah);
    kelasDiSlot(data, s.studioId, s).forEach(k =>
      tambah(salahDi("studio", "Bentrok dengan kelas " + k.matkul + " pada " + formatTanggal(k.tanggal) + ", " + formatJam(k) + ".")));
    pinjamanDiSlot(data, s.studioId, s).forEach(p => {
      if (p.status === "dipakai" || p.status === "terlambat") tambah(salahDi("studio", "Studio sedang dipakai untuk peminjaman " + p.id + "."));
      else tergeser.push(p);
    });
  });
  return { salah, tergeser };
}

// ---------- Format ----------
const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
function formatTanggal(tanggal) {
  const d = keDate(tanggal);
  return NAMA_HARI[d.getDay()] + ", " + d.getDate() + " " + NAMA_BULAN[d.getMonth()] + " " + d.getFullYear();
}
function jamTeks(jam) {
  return String(jam).padStart(2, "0") + ".00";
}
function formatJam(slot) {
  return jamTeks(slot.mulai) + "–" + jamTeks(slot.selesai);
}
