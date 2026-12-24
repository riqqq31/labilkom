// Penghubung: membaca alamat halaman, menggambar tampilan, dan menangani tombol serta formulir.

const wadah = document.getElementById("aplikasi");
let draf = null;        // isian pengajuan mahasiswa
let ui = {};            // panel yang sedang terbuka di halaman ini
let kategori = "Semua";
let tanggalLab = null;  // tanggal kalender di halaman jadwal kelas
let formKelas = null;
let ruteTerakhir = null;

function drafBaru() {
  const w = waktuSekarang();
  const mulaiHariIni = Math.max(JAM_BUKA, Math.ceil(w.jam));
  const hariIniBisa = hariKerja(w.tanggal) && mulaiHariIni < JAM_TUTUP;
  const tanggal = hariIniBisa ? w.tanggal : hariKerjaKe(tambahHari(w.tanggal, 1), 0);
  const mulai = hariIniBisa ? mulaiHariIni : JAM_BUKA;
  return { tanggal, mulai, selesai: mulai + 1, studioId: null, alat: [], lokasi: "Di dalam lab", keperluan: "" };
}
function mulaiUlangIsian() {
  draf = drafBaru();
  tanggalLab = draf.tanggal;
  formKelas = { matkul: "", dosen: "", studioId: "foto", tanggal: draf.tanggal, mulai: 9, selesai: 11, minggu: 1 };
  ui = {};
  kategori = "Semua";
}
function rute() {
  return location.hash.slice(1) || "/";
}
function pergi(alamat) {
  if (location.hash === alamat) gambar();
  else location.hash = alamat;
}
function beriTahu(teks) {
  const kotak = document.getElementById("pemberitahuan");
  kotak.textContent = teks;
  kotak.classList.add("tampil");
  clearTimeout(beriTahu.timer);
  beriTahu.timer = setTimeout(() => kotak.classList.remove("tampil"), 4000);
}
function fokus(id) {
  const el = document.getElementById(id);
  if (el) { el.focus(); el.scrollIntoView({ block: "center" }); }
}

// ---------- Menggambar halaman ----------
function gambar() {
  const alamat = rute();
  const pengguna = penggunaAktif();
  const waktu = waktuSekarang();
  if (!draf) mulaiUlangIsian();
  const pindah = alamat !== ruteTerakhir;
  if (pindah) ui = {};
  ruteTerakhir = alamat;

  if (alamat === "/demo") wadah.innerHTML = halamanDemo(ui.isiUlang);
  else if (!pengguna) wadah.innerHTML = halamanLogin(ui.salahLogin, ui.username);
  else {
    const data = muatData();
    const lab = pengguna.peran === "laboran";
    if (alamat === "/" || alamat === "/login") return location.replace(lab ? "#/lab/pengajuan" : "#/jadwal");
    // Halaman /lab hanya untuk laboran, dan halaman lain hanya untuk mahasiswa.
    const isi = alamat.startsWith("/lab/") !== lab ? halamanDitolak() : isiHalaman(alamat, data, waktu, pengguna);
    wadah.innerHTML = kerangka(pengguna, data, alamat, isi);
    if (alamat === "/pinjaman" && data.pesan.some(m => m.userId === pengguna.id && !m.dibaca)) tandaiPesanDibaca(pengguna.id);
  }
  const judul = wadah.querySelector("main h1, .demo h1, h1");
  document.title = (judul ? judul.textContent + " | " : "") + "Peminjaman Lab Ilkom";
  if (pindah) window.scrollTo(0, 0);
}
function isiHalaman(alamat, data, waktu, pengguna) {
  if (alamat === "/jadwal") return halamanJadwal(data, waktu, draf, pengguna);
  if (alamat === "/alat") return halamanKatalog(data, waktu, draf, kategori);
  if (alamat === "/ajukan") return halamanAjukan(data, waktu, draf, ui.salah);
  if (alamat === "/pinjaman") return halamanPinjaman(data, pengguna);
  if (alamat.startsWith("/pinjaman/")) return halamanDetail(data, pengguna, alamat.slice(10), waktu, ui.konfirmasi, ui.salah);
  if (alamat === "/lab/pengajuan") return halamanPengajuan(data, ui);
  if (alamat === "/lab/serah-terima") return halamanSerahTerima(data, waktu, ui);
  if (alamat === "/lab/kelas") return halamanKelas(data, waktu, tanggalLab, formKelas, ui.hasil);
  if (alamat === "/lab/alat") return halamanAlatLab(data, waktu, ui);
  return halamanTidakAda();
}
// Setelah aksi laboran: tampilkan kesalahan di baris itu, atau tutup panel dan beri tahu.
function selesaiAksi(salah, id, mode, teks) {
  if (salah.length) {
    ui = { id, mode, salah };
    gambar();
    fokus("ringkasan-salah");
  } else {
    ui = {};
    gambar();
    beriTahu(teks);
  }
}

// ---------- Tombol ----------
const AKSI = {
  "keluar": () => { keluar(); mulaiUlangIsian(); pergi("#/"); },
  "lompat": () => document.getElementById("isi").focus(),
  "isi-akun": el => {
    document.getElementById("f-username").value = el.dataset.username;
    document.getElementById("f-password").value = "demo123";
    document.querySelector("#form-login button").focus();
  },
  "ke-bidang": el => fokus("f-" + el.dataset.bidang),
  "geser-tanggal": el => {
    const n = Number(el.dataset.n);
    let t = kalenderAktif();
    do { t = tambahHari(t, n); } while (!hariKerja(t));
    if (t < waktuSekarang().tanggal) t = waktuSekarang().tanggal;
    aturKalender(t);
    gambar();
    const tombol = document.querySelector('[data-aksi="geser-tanggal"][data-n="' + n + '"]');
    if (tombol && !tombol.disabled) tombol.focus();
  },
  "pilih-slot": el => {
    const jam = Number(el.dataset.jam);
    if (rute() === "/lab/kelas") {
      bacaFormKelas();
      Object.assign(formKelas, { studioId: el.dataset.studio, tanggal: tanggalLab, mulai: jam, selesai: Math.min(jam + 2, JAM_TUTUP) });
      ui = {};
      gambar();
      fokus("f-matkul");
    } else {
      Object.assign(draf, { studioId: el.dataset.studio, mulai: jam, selesai: jam + 1 });
      pergi("#/ajukan");
    }
  },
  "saring": el => { kategori = el.dataset.kategori; gambar(); document.querySelector('.saring [aria-pressed="true"]').focus(); },
  "ubah-jumlah": el => {
    aturJumlah(el.dataset.alat, jumlahDraf(el.dataset.alat) + Number(el.dataset.n));
    const pilih = '[data-aksi="ubah-jumlah"][data-alat="' + el.dataset.alat + '"]';
    const n = el.dataset.n;
    gambar();
    const tombol = document.querySelector(pilih + '[data-n="' + n + '"]:not(:disabled)') || document.querySelector(pilih + ":not(:disabled)");
    if (tombol) tombol.focus();
  },
  "tanya-batal": () => { ui = { konfirmasi: true }; gambar(); },
  "tutup-konfirmasi": () => { ui = {}; gambar(); },
  "batalkan": el => {
    const salah = batalkanPinjaman(el.dataset.id, penggunaAktif().id);
    ui = { salah: teksKeSalah(salah) };
    gambar();
    if (!salah.length) beriTahu("Peminjaman dibatalkan");
  },
  "buka": el => {
    const { id, mode } = el.dataset;
    ui = ui.id === id && ui.mode === mode ? {} : { id, mode };
    gambar();
    const isian = document.querySelector(".kerja-form input:not([type=hidden]), .kerja-form select");
    if (isian) isian.focus();
  },
  "tutup": () => { ui = {}; gambar(); },
  "setujui": el => selesaiAksi(teksKeSalah(setujuiPinjaman(el.dataset.id)), el.dataset.id, "", el.dataset.id + " disetujui"),
  "hangus": el => selesaiAksi(teksKeSalah(hanguskanPinjaman(el.dataset.id)), el.dataset.id, "", el.dataset.id + " ditandai hangus"),
  "terlambat": el => selesaiAksi(teksKeSalah(tandaiTerlambat(el.dataset.id)), el.dataset.id, "", el.dataset.id + " ditandai terlambat"),
  "titip": el => selesaiAksi(teksKeSalah(titipKeSecurity(el.dataset.id)), el.dataset.id, "", "Titipan ke security dicatat"),
  "geser-kelas": () => simpanFormKelas(true),
  "batal-geser": () => { ui = {}; gambar(); fokus("f-tanggal"); },
  "hapus-kelas": el => { bacaFormKelas(); hapusKelas(el.dataset.id); gambar(); beriTahu("Jadwal kelas dihapus"); },
  "waktu-asli": () => { aturSimulasi(null); mulaiUlangIsian(); gambar(); beriTahu("Kembali ke waktu asli"); },
  "tanya-isi-ulang": () => { ui = { isiUlang: true }; gambar(); },
  "batal-isi-ulang": () => { ui = {}; gambar(); },
  "isi-ulang": () => { isiUlangDataDemo(); mulaiUlangIsian(); gambar(); beriTahu("Data demo sudah diisi ulang"); }
};
function teksKeSalah(daftar) {
  return daftar.map(s => typeof s === "string" ? { pesan: s } : { pesan: s.pesan });
}
function kalenderAktif() {
  return rute() === "/lab/kelas" ? tanggalLab : draf.tanggal;
}
function aturKalender(t) {
  if (rute() === "/lab/kelas") { bacaFormKelas(); tanggalLab = t; }
  else draf.tanggal = t;
}
function jumlahDraf(id) {
  const x = draf.alat.find(y => y.alatId === id);
  return x ? x.jumlah : 0;
}
function aturJumlah(id, jumlah) {
  draf.alat = draf.alat.filter(x => x.alatId !== id);
  if (jumlah !== 0) draf.alat.push({ alatId: id, jumlah });
}

document.addEventListener("click", e => {
  const el = e.target.closest("[data-aksi]");
  if (!el || el.disabled) return;
  if (el.tagName === "A") e.preventDefault();
  AKSI[el.dataset.aksi](el);
});

// ---------- Formulir ----------
function bacaFormAjukan(form) {
  const f = new FormData(form);
  draf.tanggal = f.get("tanggal");
  draf.mulai = Number(f.get("mulai"));
  draf.selesai = Number(f.get("selesai"));
  if (form.id !== "form-ajukan") return;
  draf.studioId = f.get("studio") || null;
  draf.lokasi = f.get("lokasi");
  draf.keperluan = f.get("keperluan");
  draf.alat = [];
  DAFTAR_ALAT.forEach(a => { const teks = f.get("alat-" + a.id); if (teks !== "" && Number(teks) !== 0) draf.alat.push({ alatId: a.id, jumlah: Number(teks) }); });
}
// Perbarui info ketersediaan tanpa menggambar ulang formulir, supaya kursor tidak pindah.
function segarkanKetersediaan() {
  const data = muatData();
  const nilaiFokus = document.activeElement && document.activeElement.name === "studio" ? document.activeElement.value : null;
  document.getElementById("pilihan-studio").innerHTML = pilihanStudio(data, draf);
  if (nilaiFokus !== null) document.querySelector('input[name="studio"][value="' + nilaiFokus + '"]').focus();
  data.alat.forEach(a => { document.getElementById("stok-" + a.id).innerHTML = teksStok(a, stokPadaRentang(data, a.id, draf)); });
  document.getElementById("info-mendadak").innerHTML = infoMendadak(draf, waktuSekarang());
  document.getElementById("bidang-lokasi").hidden = !draf.alat.length;
}
function bacaFormKelas() {
  const form = document.getElementById("form-kelas");
  if (!form) return;
  const f = new FormData(form);
  formKelas = { matkul: f.get("matkul"), dosen: f.get("dosen"), studioId: f.get("studioId"), tanggal: f.get("tanggal"), mulai: Number(f.get("mulai")), selesai: Number(f.get("selesai")), minggu: Number(f.get("minggu")) };
}
function simpanFormKelas(sudahKonfirmasi) {
  bacaFormKelas();
  const hasil = simpanKelas(formKelas, sudahKonfirmasi);
  if (hasil.tersimpan) {
    tanggalLab = formKelas.tanggal;
    formKelas = { ...formKelas, matkul: "", dosen: "", minggu: 1 };
    ui = {};
    gambar();
    beriTahu("Jadwal kelas tersimpan" + (hasil.tergeser.length ? ", " + hasil.tergeser.length + " peminjaman tergeser" : ""));
  } else {
    ui = { hasil };
    gambar();
    fokus(hasil.salah.length ? "ringkasan-salah" : "konfirmasi-geser");
  }
}
function bacaHasilCek(form) {
  return [...form.querySelectorAll(".cek-barang")].map(b => {
    const pisah = b.dataset.kunci.indexOf("-");
    const jenis = b.dataset.kunci.slice(0, pisah);
    const id = b.dataset.kunci.slice(pisah + 1);
    const kondisi = b.querySelector('[name="kondisi"]').value;
    const rusak = b.querySelector('[name="rusak"]');
    return { [jenis === "alat" ? "alatId" : "studioId"]: id, kondisi, unitRusak: kondisi === "Rusak" && rusak ? Number(rusak.value) : 0, catatan: b.querySelector('[name="catatan"]').value.trim() };
  });
}

const KIRIM = {
  "form-login": form => {
    const f = new FormData(form);
    if (masuk(f.get("username"), f.get("password"))) { mulaiUlangIsian(); pergi("#/"); return; }
    ui = { salahLogin: "Username atau password salah. Cek lagi, atau pilih akun demo di bawah.", username: f.get("username") };
    gambar();
    fokus("f-password");
  },
  "form-simulasi": form => { aturSimulasi(new FormData(form).get("simulasi")); mulaiUlangIsian(); gambar(); beriTahu("Waktu simulasi dipakai"); },
  "form-slot": () => {},
  "form-ajukan": form => {
    bacaFormAjukan(form);
    const hasil = ajukanPinjaman(draf, penggunaAktif().id);
    if (hasil.salah.length) { ui = { salah: hasil.salah }; gambar(); fokus("ringkasan-salah"); return; }
    draf = drafBaru();
    pergi("#/pinjaman/" + hasil.pinjaman.id);
    beriTahu("Pengajuan " + hasil.pinjaman.id + " terkirim");
  },
  "form-tolak": form => selesaiAksi(teksKeSalah(tolakPinjaman(form.dataset.id, new FormData(form).get("alasan"))), form.dataset.id, "tolak", form.dataset.id + " ditolak"),
  "form-cek": form => {
    const simpan = form.dataset.jenis === "ambil" ? catatPengambilan : catatPengembalian;
    selesaiAksi(teksKeSalah(simpan(form.dataset.id, bacaHasilCek(form))), form.dataset.id, form.dataset.jenis, form.dataset.jenis === "ambil" ? "Pengambilan dicatat" : "Pengembalian dicatat");
  },
  "form-rutin": form => {
    const f = new FormData(form);
    const salah = f.get("unit") === "" ? ["Isi jumlah unit rusak."] : catatCekRutin(form.dataset.id, Number(f.get("unit")), f.get("catatan"));
    selesaiAksi(teksKeSalah(salah), form.dataset.id, "rutin", "Hasil cek tersimpan");
  },
  "form-kelas": () => simpanFormKelas(false)
};
document.addEventListener("submit", e => { e.preventDefault(); KIRIM[e.target.id](e.target); });

document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "tanggal-kalender") { if (el.value) { aturKalender(el.value); gambar(); } return; }
  if (el.name === "kondisi") {
    const rusak = el.closest(".cek-barang").querySelector(".unit-rusak");
    if (rusak) rusak.hidden = el.value !== "Rusak";
  }
  if (el.form && el.form.id === "form-slot") { const id = el.id; bacaFormAjukan(el.form); gambar(); document.getElementById(id).focus(); }
});
document.addEventListener("input", e => {
  if (e.target.form && e.target.form.id === "form-ajukan") { bacaFormAjukan(e.target.form); segarkanKetersediaan(); }
});

// Tab lain mengubah data: gambar ulang, kecuali ada formulir yang sedang diisi.
window.addEventListener("storage", e => {
  if (e.key !== KUNCI_DATA && e.key !== KUNCI_SIMULASI) return;
  if (["/ajukan", "/lab/kelas", "/demo"].includes(rute()) || ui.id) return;
  gambar();
});
window.addEventListener("hashchange", gambar);
gambar();
