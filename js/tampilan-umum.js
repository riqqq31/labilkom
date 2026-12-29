// Potongan tampilan yang dipakai mahasiswa dan laboran.

// Ikon dari Lucide (lisensi ISC), disimpan di sini supaya web tetap jalan tanpa internet.
const IKON = {
  jadwal: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  kamera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  daftar: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  masuk: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11"/>',
  serah: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  kelas: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  alat: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',
  keluar: '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  tambah: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  kurang: '<path d="M5 12h14"/>',
  kiri: '<path d="m15 18-6-6 6-6"/>',
  kanan: '<path d="m9 18 6-6-6-6"/>',
  atur: '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
  awas: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'
};
function ikon(nama) {
  return '<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IKON[nama] + "</svg>";
}

// Semua teks dari pengguna lewat fungsi ini sebelum masuk ke HTML.
function esc(teks) {
  return String(teks == null ? "" : teks).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const NAMA_STATUS = {
  diajukan: "Menunggu", disetujui: "Disetujui", dipakai: "Sedang dipakai", selesai: "Selesai", terlambat: "Terlambat",
  ditolak: "Ditolak", batal: "Dibatalkan", hangus: "Hangus", tergeser: "Tergeser kelas"
};
function labelStatus(status) {
  return '<span class="status status-' + status + '">' + NAMA_STATUS[status] + "</span>";
}
function labelMendadak(p) {
  return p.mendadak ? '<span class="status status-mendadak">Mendadak</span>' : "";
}
function namaPengguna(id) {
  const u = DAFTAR_PENGGUNA.find(x => x.id === id);
  return u ? u.nama : "-";
}
function namaStudio(data, id) {
  const s = data.studio.find(x => x.id === id);
  return s ? s.nama : "-";
}

// ---------- Isian ----------
// Hanya jam layanan: mulai 09.00 sampai 15.00, selesai 10.00 sampai 16.00. periksaWaktu tetap memeriksa ulang.
function pilihanJam(nama, nilai, label, salah) {
  const geser = nama === "selesai" ? 1 : 0;
  let isi = "";
  for (let jam = JAM_BUKA + geser; jam < JAM_TUTUP + geser; jam++) isi += '<option value="' + jam + '"' + (jam === nilai ? " selected" : "") + ">" + jamTeks(jam) + "</option>";
  return bidang(nama, label, '<select id="f-' + nama + '" name="' + nama + '"' + atributSalah(nama, salah) + ">" + isi + "</select>", salah);
}
function atributSalah(nama, salah) {
  return (salah || []).some(s => s.bidang === nama) ? ' aria-invalid="true" aria-describedby="salah-' + nama + '"' : "";
}
function pesanBidang(nama, salah) {
  const ini = (salah || []).filter(s => s.bidang === nama);
  return ini.length ? '<p class="salah-bidang" id="salah-' + nama + '">' + ini.map(s => esc(s.pesan)).join(" ") + "</p>" : "";
}
function bidang(nama, label, kontrol, salah, bantuan) {
  return '<div class="bidang"><label for="f-' + nama + '">' + label + "</label>" + kontrol + (bantuan ? '<p class="bantuan">' + bantuan + "</p>" : "") + pesanBidang(nama, salah) + "</div>";
}
// Ringkasan kesalahan di atas formulir. Tiap baris menuju isian yang harus diperbaiki.
function ringkasanSalah(salah, judul) {
  if (!salah || !salah.length) return "";
  return '<div class="kotak-salah" role="alert" tabindex="-1" id="ringkasan-salah"><h2>' + (judul || "Pengajuan belum bisa dikirim") + "</h2><ul>" +
    salah.map(s => "<li>" + (s.bidang ? '<button type="button" class="tautan" data-aksi="ke-bidang" data-bidang="' + s.bidang + '">' + esc(s.pesan) + "</button>" : esc(s.pesan || s)) + "</li>").join("") + "</ul></div>";
}

// ---------- Pemilih tanggal ----------
// Panah berpindah satu minggu, deretan di bawahnya memilih hari dan memperlihatkan sisa slotnya.
function seninDari(tanggal) {
  const kerja = hariKerjaKe(tanggal, 0);
  return tambahHari(kerja, 1 - keDate(kerja).getDay());
}
function pemilihTanggal(data, tanggal, waktu) {
  const senin = seninDari(tanggal);
  const total = data.studio.length * (JAM_TUTUP - JAM_BUKA);
  const hari = [0, 1, 2, 3, 4].map(n => {
    const t = tambahHari(senin, n);
    const lewat = t < waktu.tanggal;
    const kosong = slotKosong(data, t, waktu);
    return '<button type="button" data-aksi="pilih-tanggal" data-tanggal="' + t + '" aria-pressed="' + (t === tanggal) + '" aria-label="' + formatTanggal(t) + ", " + (lewat ? "sudah lewat" : kosong + " slot kosong") + '"' + (lewat ? " disabled" : "") + ">" +
      "<span>" + NAMA_HARI[n + 1].slice(0, 3) + "</span><b>" + keDate(t).getDate() + '</b><i class="sisa-hari"><i style="width:' + Math.round(kosong / total * 100) + '%"></i></i><small>' + (lewat ? "Lewat" : kosong + " kosong") + "</small></button>";
  }).join("");
  return '<div class="pilih-tanggal">' +
    '<button type="button" class="tombol-ikon" data-aksi="geser-tanggal" data-n="-7" aria-label="Minggu sebelumnya"' + (senin <= waktu.tanggal ? " disabled" : "") + ">" + ikon("kiri") + "</button>" +
    '<div class="tanggal-tengah"><label for="tanggal-kalender">' + formatTanggal(tanggal) + '</label><input type="date" id="tanggal-kalender" value="' + tanggal + '" aria-label="Pilih tanggal"></div>' +
    '<button type="button" class="tombol-ikon" data-aksi="geser-tanggal" data-n="7" aria-label="Minggu berikutnya">' + ikon("kanan") + "</button></div>" +
    '<div class="deret-hari" role="group" aria-label="Pilih hari">' + hari + "</div>";
}

// ---------- Kalender satu hari ----------
// Kolom = studio, baris = jam. Hijau berarti kosong, seperti layar hijau yang siap dipakai.
function kalenderStudio(data, tanggal, waktu, mode, userId, terpilih) {
  if (!hariKerja(tanggal)) return '<div class="kosong"><h2>Lab tutup di akhir pekan</h2><p>Pilih hari Senin sampai Jumat.</p></div>';
  const baris = jam => jam - JAM_BUKA + 2;
  let isi = '<div class="kal-pojok" style="grid-area:1/1"></div>';
  data.studio.forEach((s, i) => { isi += '<div class="kal-studio" style="grid-area:1/' + (i + 2) + '"><span class="nama-panjang">' + esc(s.nama) + '</span><span class="nama-pendek">' + esc(s.singkat) + "</span></div>"; });
  for (let jam = JAM_BUKA; jam < JAM_TUTUP; jam++) isi += '<div class="kal-jam" style="grid-area:' + baris(jam) + '/1">' + jamTeks(jam) + "</div>";

  data.studio.forEach((s, i) => {
    const hari = { tanggal, mulai: JAM_BUKA, selesai: JAM_TUTUP };
    const blok = kelasDiSlot(data, s.id, hari).map(k => ({ slot: k, jenis: "kelas", label: "Kelas", rinci: k.matkul }))
      .concat(pinjamanDiSlot(data, s.id, hari).map(p => ({
        slot: p, jenis: p.status === "diajukan" ? "menunggu" : "terisi", label: p.status === "diajukan" ? "Menunggu" : "Terisi",
        rinci: mode === "laboran" ? p.id : p.userId === userId ? "Punyamu" : "", nama: mode === "laboran" ? namaPengguna(p.userId) : ""
      })));
    blok.forEach(b => {
      // Laboran mengetuk blok untuk melihat rinciannya. Mahasiswa hanya bisa membuka peminjamannya sendiri.
      const [buka, tutup] = mode === "laboran" ? ['button type="button" data-aksi="lihat-blok" data-id="' + b.slot.id + '" aria-expanded="' + (b.slot.id === terpilih) + '"', "button"]
        : b.rinci === "Punyamu" ? ['a href="#/pinjaman/' + b.slot.id + '"', "a"] : ["div", "div"];
      isi += "<" + buka + ' class="kal-blok kal-' + b.jenis + '" style="grid-area:' + baris(b.slot.mulai) + "/" + (i + 2) + "/" + baris(b.slot.selesai) + '"><strong>' + b.label + "</strong>" + (b.rinci ? "<span>" + esc(b.rinci) + "</span>" : "") + (b.nama && b.slot.selesai - b.slot.mulai > 1 ? '<span class="kal-nama">' + esc(b.nama) + "</span>" : "") + '<span class="hanya-pembaca">' + esc(s.nama) + ", " + formatJam(b.slot) + "</span></" + tutup + ">";
    });
    for (let jam = JAM_BUKA; jam < JAM_TUTUP; jam++) {
      if (blok.some(b => jam >= b.slot.mulai && jam < b.slot.selesai)) continue;
      const lewat = tanggal < waktu.tanggal || (tanggal === waktu.tanggal && jam < waktu.jam);
      const area = 'style="grid-area:' + baris(jam) + "/" + (i + 2) + '"';
      isi += lewat ? '<div class="kal-lewat" ' + area + '><span class="hanya-pembaca">Sudah lewat</span></div>'
        : '<button type="button" class="kal-kosong" ' + area + ' data-aksi="pilih-slot" data-studio="' + s.id + '" data-jam="' + jam + '" aria-label="' + esc(s.nama) + " kosong, " + formatJam({ mulai: jam, selesai: jam + 1 }) + '">' + ikon("tambah") + "</button>";
    }
  });
  return '<div class="kalender" style="grid-template-rows:auto repeat(' + (JAM_TUTUP - JAM_BUKA) + ',var(--tinggi-jam))">' + isi + "</div>" +
    '<ul class="keterangan"><li><i class="k-kosong"></i>Kosong</li><li><i class="k-menunggu"></i>Menunggu</li><li><i class="k-terisi"></i>Terisi</li><li><i class="k-kelas"></i>Kelas</li></ul>';
}

// ---------- Unit alat ----------
// Satu kotak mewakili satu unit, jadi sisa stok terlihat tanpa menghitung.
function unitAlat(alat, stok) {
  const jenis = [];
  for (let i = 0; i < alat.rusak; i++) jenis.push("rusak");
  for (let i = 0; i < stok.dipinjam; i++) jenis.push("terisi");
  for (let i = 0; i < stok.diajukan; i++) jenis.push("menunggu");
  while (jenis.length < alat.jumlah) jenis.push("kosong");
  return '<span class="unit" aria-hidden="true">' + jenis.slice(0, alat.jumlah).reverse().map(j => '<i class="k-' + j + '"></i>').join("") + "</span>";
}
function teksStok(alat, stok) {
  const rinci = [];
  if (stok.dipinjam) rinci.push(stok.dipinjam + " dipinjam");
  if (stok.diajukan) rinci.push(stok.diajukan + " diajukan");
  if (alat.rusak) rinci.push(alat.rusak + " rusak");
  return "<strong>Sisa " + Math.max(0, stok.sisa) + " dari " + alat.jumlah + "</strong>" + (rinci.length ? " (" + rinci.join(", ") + ")" : "");
}

// ---------- Kerangka halaman ----------
const MENU = {
  mahasiswa: [["#/jadwal", "jadwal", "Jadwal"], ["#/alat", "kamera", "Alat"], ["#/pinjaman", "daftar", "Pinjamanku"]],
  laboran: [["#/lab/pengajuan", "masuk", "Pengajuan"], ["#/lab/serah-terima", "serah", "Serah terima"], ["#/lab/kelas", "kelas", "Jadwal kelas"], ["#/lab/alat", "alat", "Alat"]]
};
function kerangka(pengguna, data, rute, isi) {
  const jumlah = {
    "#/pinjaman": data.pesan.filter(m => m.userId === pengguna.id && !m.dibaca).length,
    "#/lab/pengajuan": data.pinjaman.filter(p => p.status === "diajukan").length
  };
  const menu = MENU[pengguna.peran].map(([alamat, gambar, label]) => {
    const aktif = rute.startsWith(alamat.slice(1));
    return '<a href="' + alamat + '"' + (aktif ? ' aria-current="page"' : "") + ">" + ikon(gambar) + "<span>" + label + "</span>" +
      (jumlah[alamat] ? '<b class="jumlah" aria-label="' + jumlah[alamat] + ' baru">' + jumlah[alamat] + "</b>" : "") + "</a>";
  }).join("");
  const waktu = waktuSekarang();
  return '<a class="lompat" href="#isi" data-aksi="lompat">Langsung ke isi</a><div class="kerangka peran-' + pengguna.peran + '">' +
    '<header class="atas"><div class="merek">Lab Ilkom<span>Peminjaman studio dan alat</span></div>' +
    '<nav class="menu" aria-label="Menu utama">' + menu + "</nav>" +
    '<div class="akun"><span>' + esc(pengguna.nama) + '</span><button type="button" data-aksi="keluar">' + ikon("keluar") + "<span>Keluar</span></button></div></header>" +
    '<main id="isi" tabindex="-1">' + (ambilSimulasi() ? '<p class="info-simulasi">' + ikon("atur") + "Waktu simulasi: " + formatTanggal(waktu.tanggal) + ", " + waktu.teks + "</p>" : "") + isi +
    '<footer><a href="#/demo">Alat bantu uji</a><span>Prototype dengan data demo</span></footer></main></div>';
}

// ---------- Login ----------
function halamanLogin(salah, username) {
  return '<div class="login"><header class="login-merek"><h1>Pinjam studio dan alat Lab Ilkom</h1><p>Lihat yang kosong, ajukan, lalu pantau statusnya di satu tempat.</p>' +
    '<div class="login-gambar" aria-hidden="true">' + "kkmkttkkkkakkmkkttkakkkkkmka".split("").map(x => '<i class="k-' + { k: "kosong", m: "menunggu", t: "terisi", a: "kelas" }[x] + '"></i>').join("") + "</div></header>" +
    '<main class="login-isi" id="isi"><form id="form-login" novalidate><h2>Masuk</h2>' + (salah ? '<div class="kotak-salah" role="alert"><p>' + esc(salah) + "</p></div>" : "") +
    bidang("username", "Username", '<input id="f-username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + esc(username || "") + '">') +
    bidang("password", "Password", '<input id="f-password" name="password" type="password" autocomplete="current-password">') +
    '<button class="tombol utama lebar">Masuk</button></form>' +
    '<div class="akun-demo"><h2>Akun demo</h2><p>Password semuanya <b>demo123</b>. Pilih akun untuk mengisi formulir.</p><div class="baris-tombol">' +
    DAFTAR_PENGGUNA.map(u => '<button type="button" class="tombol" data-aksi="isi-akun" data-username="' + u.username + '">' + u.username + "</button>").join("") + "</div></div>" +
    '<footer><a href="#/demo">Alat bantu uji</a></footer></main></div>';
}

function halamanDitolak() {
  return '<div class="kosong"><h1>Akses ditolak</h1><p>Halaman ini tidak tersedia untuk akunmu.</p><a class="tombol utama" href="#/">Kembali ke halaman utama</a></div>';
}
function halamanTidakAda() {
  return '<div class="kosong"><h1>Halaman tidak ditemukan</h1><p>Alamatnya mungkin salah ketik.</p><a class="tombol utama" href="#/">Kembali ke halaman utama</a></div>';
}

// ---------- Alat bantu uji ----------
function halamanDemo(konfirmasi) {
  const w = waktuSekarang();
  const nilai = w.tanggal + "T" + w.teks.replace(".", ":");
  return '<main class="demo"><h1>Alat bantu uji</h1><p>Halaman ini untuk pengujian prototype, bukan bagian dari alur peminjaman.</p>' +
    '<section><h2>Waktu simulasi</h2><p>Waktu berhenti di nilai yang dipilih, supaya aturan H-2, hangus, dan terlambat bisa diuji kapan saja.</p>' +
    '<p>Sekarang: <b>' + formatTanggal(w.tanggal) + ", " + w.teks + "</b> (" + (ambilSimulasi() ? "simulasi" : "waktu asli") + ")</p>" +
    '<form id="form-simulasi"><div class="bidang"><label for="f-simulasi">Tanggal dan jam</label><input type="datetime-local" id="f-simulasi" name="simulasi" value="' + nilai + '" required></div>' +
    '<div class="baris-tombol"><button class="tombol utama">Pakai waktu ini</button><button type="button" class="tombol" data-aksi="waktu-asli"' + (ambilSimulasi() ? "" : " disabled") + ">Kembali ke waktu asli</button></div></form></section>" +
    "<section><h2>Data demo</h2><p>Mengisi ulang akan menghapus semua pengajuan, jadwal kelas, dan catatan cek yang dibuat saat menguji.</p>" +
    (konfirmasi ? '<div class="baris-tombol"><button type="button" class="tombol bahaya" data-aksi="isi-ulang">Hapus dan isi ulang</button><button type="button" class="tombol" data-aksi="batal-isi-ulang">Batal</button></div>'
      : '<button type="button" class="tombol" data-aksi="tanya-isi-ulang">Isi ulang data demo</button>') + "</section>" +
    (penyimpananTetap ? "" : '<div class="kotak-salah"><p>Browser ini memblokir penyimpanan, jadi data hilang saat halaman dimuat ulang. Buka lewat Chrome atau Edge tanpa mode privat.</p></div>') +
    '<a class="tombol" href="#/">Kembali</a></main>';
}
