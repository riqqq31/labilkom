// Halaman mahasiswa: jadwal studio, katalog alat, formulir pengajuan, daftar dan detail pinjaman.

function halamanJadwal(data, waktu, draf, pengguna) {
  return '<div class="judul"><h1>Jadwal studio</h1><p>Ketuk jam hijau untuk mulai meminjam.</p></div>' +
    pemilihTanggal(data, draf.tanggal, waktu) + kalenderStudio(data, draf.tanggal, waktu, "mahasiswa", pengguna.id);
}

function halamanKatalog(data, waktu, draf, kategori) {
  const semua = ["Semua", ...new Set(data.alat.map(a => a.kategori))];
  const dipilih = draf.alat.reduce((n, x) => n + (x.jumlah || 0), 0);
  const slotSah = draf.selesai > draf.mulai && draf.tanggal;
  return '<div class="judul"><h1>Katalog alat</h1><p>Sisa stok mengikuti tanggal dan jam yang dipilih.</p></div>' +
    '<form id="form-slot" class="baris-slot"><div class="bidang"><label for="f-tanggal">Tanggal</label><input type="date" id="f-tanggal" name="tanggal" value="' + esc(draf.tanggal) + '"></div>' +
    pilihanJam("mulai", draf.mulai, "Mulai") + pilihanJam("selesai", draf.selesai, "Selesai") + "</form>" +
    (slotSah ? "" : '<p class="salah-bidang">Jam selesai harus setelah jam mulai.</p>') +
    '<div class="saring" role="group" aria-label="Kategori alat">' + semua.map(k => '<button type="button" data-aksi="saring" data-kategori="' + esc(k) + '" aria-pressed="' + (k === kategori) + '">' + esc(k) + "</button>").join("") + "</div>" +
    '<ul class="daftar-alat">' + data.alat.filter(a => kategori === "Semua" || a.kategori === kategori).map(a => {
      const stok = stokPadaRentang(data, a.id, draf);
      const pilih = (draf.alat.find(x => x.alatId === a.id) || { jumlah: 0 }).jumlah;
      return '<li data-alat="' + a.id + '">' + gambarAlat(a.id) + '<div class="alat-info"><h2>' + esc(a.nama) + "</h2><p>" + esc(a.kelengkapan) + '</p></div><div class="alat-stok">' + unitAlat(a, stok) + "<p>" + teksStok(a, stok) + "</p></div>" +
        '<div class="jumlah-pilih"><button type="button" class="tombol-ikon" data-aksi="ubah-jumlah" data-alat="' + a.id + '" data-n="-1" aria-label="Kurangi ' + esc(a.nama) + '"' + (pilih < 1 ? " disabled" : "") + ">" + ikon("kurang") + '</button><output aria-label="Jumlah ' + esc(a.nama) + '">' + pilih + "</output>" +
        '<button type="button" class="tombol-ikon" data-aksi="ubah-jumlah" data-alat="' + a.id + '" data-n="1" aria-label="Tambah ' + esc(a.nama) + '"' + (!slotSah || pilih >= stok.sisa ? " disabled" : "") + ">" + ikon("tambah") + "</button></div></li>";
    }).join("") + "</ul>" +
    (dipilih ? '<div class="bilah-bawah"><span><b>' + dipilih + " unit</b> dipilih</span><a class=\"tombol utama\" href=\"#/ajukan\">Lanjut ke pengajuan</a></div>" : "");
}

function halamanAjukan(data, waktu, draf, salah) {
  const jumlah = id => { const x = draf.alat.find(y => y.alatId === id); return x ? x.jumlah : 0; };
  return '<div class="judul"><h1>Ajukan peminjaman</h1><p>Pilih studio, alat, atau keduanya.</p></div>' +
    '<form id="form-ajukan" novalidate>' + ringkasanSalah(salah) +
    '<fieldset><legend>Waktu</legend><div class="baris-slot"><div class="bidang"><label for="f-tanggal">Tanggal</label><input type="date" id="f-tanggal" name="tanggal" value="' + esc(draf.tanggal) + '"' + atributSalah("tanggal", salah) + ">" + pesanBidang("tanggal", salah) + "</div>" +
    pilihanJam("mulai", draf.mulai, "Mulai", salah) + pilihanJam("selesai", draf.selesai, "Selesai", salah) + '</div><p class="bantuan">Senin sampai Jumat, 09.00 sampai 16.00.</p><div id="info-mendadak">' + infoMendadak(draf, waktu) + "</div></fieldset>" +
    '<fieldset id="f-studio" tabindex="-1"><legend>Studio</legend><div class="pilih-studio" id="pilihan-studio">' + pilihanStudio(data, draf) + "</div>" + pesanBidang("studio", salah) + "</fieldset>" +
    "<fieldset><legend>Alat</legend><ul class=\"alat-formulir\">" + data.alat.map(a =>
      '<li><label for="f-alat-' + a.id + '">' + esc(a.nama) + '<span id="stok-' + a.id + '">' + teksStok(a, stokPadaRentang(data, a.id, draf)) + '</span></label><div class="langkah"><button type="button" class="tombol-ikon" data-aksi="langkah" data-alat="' + a.id + '" data-n="-1" aria-label="Kurangi ' + esc(a.nama) + '">' + ikon("kurang") + '</button><input type="number" inputmode="numeric" min="0" step="1" id="f-alat-' + a.id + '" name="alat-' + a.id + '" value="' + jumlah(a.id) + '"' + atributSalah("alat-" + a.id, salah) + '><button type="button" class="tombol-ikon" data-aksi="langkah" data-alat="' + a.id + '" data-n="1" aria-label="Tambah ' + esc(a.nama) + '">' + ikon("tambah") + "</button></div>" + pesanBidang("alat-" + a.id, salah) + "</li>").join("") + "</ul>" +
    '<div class="bidang" id="bidang-lokasi"' + (draf.alat.length ? "" : " hidden") + '><label for="f-lokasi">Alat dipakai di mana?</label><select id="f-lokasi" name="lokasi">' + ["Di dalam lab", "Sekitar kampus"].map(l => "<option" + (l === draf.lokasi ? " selected" : "") + ">" + l + "</option>").join("") + '</select><p class="bantuan">Alat hanya boleh dipakai di sekitar kampus dan kembali di hari yang sama.</p></div></fieldset>' +
    "<fieldset><legend>Keperluan</legend>" + bidang("keperluan", "Dipakai untuk apa?", '<textarea id="f-keperluan" name="keperluan" rows="3" maxlength="200"' + atributSalah("keperluan", salah) + ">" + esc(draf.keperluan) + "</textarea>", salah) + "</fieldset>" +
    '<div class="panel ringkasan"><h2>Yang akan diajukan</h2><dl class="rincian" id="ringkasan-draf">' + ringkasanDraf(data, draf) + "</dl>" +
    '<div class="baris-tombol"><button class="tombol utama">Kirim pengajuan</button><a class="tombol" href="#/jadwal">Kembali ke jadwal</a></div><p class="bantuan">Isian tersimpan otomatis selama tab ini terbuka.</p></div></form>';
}
function ringkasanDraf(data, draf) {
  const alat = draf.alat.filter(x => x.jumlah > 0).map(x => esc(data.alat.find(a => a.id === x.alatId).nama) + " ×" + x.jumlah);
  const baris = (dt, dd) => "<div><dt>" + dt + "</dt><dd>" + dd + "</dd></div>";
  return baris("Waktu", (draf.tanggal ? formatTanggal(draf.tanggal) : "Tanggal belum dipilih") + ", " + formatJam(draf)) +
    baris("Studio", draf.studioId ? esc(namaStudio(data, draf.studioId)) : "Tanpa studio") + baris("Alat", alat.join(", ") || "Belum ada");
}
function infoMendadak(draf, waktu) {
  if (!draf.tanggal || draf.tanggal < waktu.tanggal || !apakahMendadak(draf.tanggal, waktu)) return "";
  return '<p class="catatan">' + ikon("awas") + "Kurang dari H-2. Pengajuan tetap bisa dikirim dan akan diberi tanda mendadak.</p>";
}
function pilihanStudio(data, draf) {
  const tanpa = '<label class="opsi"><input type="radio" name="studio" value=""' + (draf.studioId ? "" : " checked") + "><span><b>Tanpa studio</b><small>Hanya pinjam alat</small></span></label>";
  return tanpa + data.studio.map(s => {
    const kelas = kelasDiSlot(data, s.id, draf).length;
    const pinjam = pinjamanDiSlot(data, s.id, draf).length;
    const ket = kelas ? ["Dipakai kelas", "terisi"] : pinjam ? ["Sudah terisi", "terisi"] : ["Kosong", "kosong"];
    return '<label class="opsi"><input type="radio" name="studio" value="' + s.id + '"' + (draf.studioId === s.id ? " checked" : "") + "><span><b>" + esc(s.nama) + '</b><small><i class="k-' + ket[1] + '"></i>' + ket[0] + "</small></span></label>";
  }).join("");
}

function halamanPinjaman(data, pengguna) {
  const milik = data.pinjaman.filter(p => p.userId === pengguna.id).sort((a, b) => (b.tanggal + jamTeks(b.mulai)).localeCompare(a.tanggal + jamTeks(a.mulai)));
  const pesan = data.pesan.filter(m => m.userId === pengguna.id).slice(0, 5);
  const aktif = milik.filter(p => STATUS_MENGUNCI.includes(p.status)).reverse();
  const lama = milik.filter(p => !STATUS_MENGUNCI.includes(p.status));
  const baris = p => '<li><a href="#/pinjaman/' + p.id + '"><span class="pinjam-isi"><b>' + esc(ringkasPinjaman(data, p)) + "</b><span>" + formatTanggal(p.tanggal) + ", " + formatJam(p) + '</span></span><span class="pinjam-status">' + labelStatus(p.status) + labelMendadak(p) + "</span></a></li>";
  return '<div class="judul"><h1>Pinjamanku</h1></div>' +
    (pesan.length ? '<section><h2>Pesan</h2><ul class="daftar-pesan">' + pesan.map(m => '<li class="' + (m.dibaca ? "" : "baru") + '"><a href="#/pinjaman/' + m.pinjamanId + '"><b>' + esc(m.judul) + "</b><span>" + esc(m.isi) + "</span></a></li>").join("") + "</ul></section>" : "") +
    "<section><h2>Berjalan</h2>" + (aktif.length ? '<ul class="daftar-pinjam">' + aktif.map(baris).join("") + "</ul>" : '<div class="kosong kecil"><p>Belum ada peminjaman yang berjalan. Lihat jadwal untuk mencari studio kosong.</p><a class="tombol utama" href="#/jadwal">Lihat jadwal</a></div>') + "</section>" +
    (lama.length ? '<section><h2>Riwayat</h2><ul class="daftar-pinjam">' + lama.map(baris).join("") + "</ul></section>" : "");
}

function halamanDetail(data, pengguna, id, waktu, konfirmasi, salah) {
  const p = data.pinjaman.find(x => x.id === id);
  if (!p) return halamanTidakAda();
  if (p.userId !== pengguna.id) return halamanDitolak();
  const bisaBatal = ["diajukan", "disetujui"].includes(p.status) && !sudahMulai(p, waktu);
  const ket = {
    diajukan: "Slot dan stok sudah dikunci untukmu sambil menunggu keputusan laboran.", disetujui: "Datang sesuai jam. Alat dicek bersama laboran sebelum dibawa.",
    dipakai: "Kembalikan alat ke lab sebelum jam selesai.", terlambat: "Jam selesai sudah lewat. Segera hubungi laboran.", selesai: "Peminjaman sudah selesai.",
    ditolak: "Alasan: " + p.alasan, batal: "Peminjaman ini kamu batalkan.", hangus: "Peminjam tidak datang pada jam yang dipilih.", tergeser: "Jamnya dipakai praktik kelas. Silakan ajukan lagi di jam lain."
  };
  return '<a class="kembali" href="#/pinjaman">' + ikon("kiri") + "Pinjamanku</a>" +
    '<div class="judul"><h1>' + esc(ringkasPinjaman(data, p)) + '</h1><p class="baris-status">' + labelStatus(p.status) + labelMendadak(p) + "</p></div><p>" + esc(ket[p.status]) + "</p>" +
    '<dl class="rincian"><div><dt>Nomor</dt><dd>' + p.id + "</dd></div><div><dt>Tanggal</dt><dd>" + formatTanggal(p.tanggal) + "</dd></div><div><dt>Jam</dt><dd>" + formatJam(p) + "</dd></div>" +
    "<div><dt>Studio</dt><dd>" + (p.studioId ? esc(namaStudio(data, p.studioId)) : "Tanpa studio") + "</dd></div>" +
    "<div><dt>Alat</dt><dd>" + (p.alat.length ? p.alat.map(x => esc(data.alat.find(a => a.id === x.alatId).nama) + " ×" + x.jumlah).join("<br>") : "Tanpa alat") + "</dd></div>" +
    (p.alat.length ? "<div><dt>Lokasi pakai</dt><dd>" + esc(p.lokasi) + "</dd></div>" : "") + "<div><dt>Keperluan</dt><dd>" + esc(p.keperluan) + "</dd></div></dl>" + ringkasanSalah(salah, "Belum bisa dibatalkan") +
    (bisaBatal ? konfirmasi ? '<div class="konfirmasi"><p>Batalkan peminjaman ini? Slotnya langsung dibuka untuk orang lain.</p><div class="baris-tombol"><button type="button" class="tombol bahaya" data-aksi="batalkan" data-id="' + p.id + '">Batalkan peminjaman</button><button type="button" class="tombol" data-aksi="tutup-konfirmasi">Tidak jadi</button></div></div>'
      : '<button type="button" class="tombol" data-aksi="tanya-batal">Batalkan peminjaman</button>' : "") +
    (["ditolak", "tergeser", "hangus", "batal"].includes(p.status) ? '<a class="tombol utama" href="#/jadwal">Cari jam lain</a>' : "");
}
