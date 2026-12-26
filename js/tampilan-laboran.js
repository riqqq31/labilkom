// Halaman laboran: pengajuan, serah terima, jadwal kelas, dan alat.

function barisPinjaman(data, p) {
  return '<div class="kerja-isi"><h3>' + esc(ringkasPinjaman(data, p)) + '</h3><p class="kerja-waktu">' + formatTanggal(p.tanggal) + ", " + formatJam(p) + "</p><p>" + esc(namaPengguna(p.userId)) + ", " + esc(p.keperluan) + (p.alat.length ? ". Dipakai: " + esc(p.lokasi).toLowerCase() : "") + '</p><p class="baris-status">' + labelStatus(p.status) + labelMendadak(p) + "<span>" + p.id + "</span></p></div>";
}
function perluDicek(alat, riwayat) {
  return alat.rusak > 0 || (riwayat.length > 0 && !riwayat[0].kondisi.startsWith("Baik"));
}
function urutWaktu(a, b) {
  return (a.tanggal + jamTeks(a.mulai)).localeCompare(b.tanggal + jamTeks(b.mulai));
}

function halamanPengajuan(data, ui) {
  // Yang lebih dulu mengajukan ditampilkan lebih dulu.
  const menunggu = data.pinjaman.filter(p => p.status === "diajukan").sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  const putus = data.pinjaman.filter(p => p.status !== "diajukan").sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true })).slice(0, 12);
  return '<div class="judul"><h1>Pengajuan</h1><p>' + (menunggu.length ? menunggu.length + " menunggu keputusan, diurutkan dari yang paling dulu masuk." : "Tidak ada yang menunggu.") + "</p></div>" +
    (menunggu.length ? '<h2 class="hanya-pembaca">Menunggu keputusan</h2><ul class="daftar-kerja">' + menunggu.map(p => {
      const terbuka = ui.id === p.id;
      return "<li>" + barisPinjaman(data, p) + '<div class="kerja-aksi"><button type="button" class="tombol utama" data-aksi="setujui" data-id="' + p.id + '" aria-label="Setujui ' + p.id + '">Setujui</button><button type="button" class="tombol" data-aksi="buka" data-mode="tolak" data-id="' + p.id + '" aria-expanded="' + (terbuka && ui.mode === "tolak") + '" aria-label="Tolak ' + p.id + '">Tolak</button></div>' +
        (terbuka ? '<div class="kerja-form">' + ringkasanSalah(ui.salah, "Belum bisa disimpan") + (ui.mode === "tolak" ? '<form id="form-tolak" data-id="' + p.id + '">' + bidang("alasan", "Alasan penolakan", '<input id="f-alasan" name="alasan" maxlength="150">', null, "Alasan ini dikirim ke mahasiswa.") + '<div class="baris-tombol"><button class="tombol bahaya">Tolak pengajuan</button><button type="button" class="tombol" data-aksi="tutup">Batal</button></div></form>' : "") + "</div>" : "") + "</li>";
    }).join("") + "</ul>" : '<div class="kosong"><h2>Semua pengajuan sudah diputuskan</h2><p>Pengajuan baru dari mahasiswa muncul di sini.</p></div>') +
    '<section><h2 id="j-putus">Sudah diputuskan</h2><div class="gulir" tabindex="0" role="region" aria-labelledby="j-putus"><table><thead><tr><th>Nomor</th><th>Peminjaman</th><th>Waktu</th><th>Peminjam</th><th>Status</th></tr></thead><tbody>' +
    putus.map(p => "<tr><td>" + p.id + "</td><td>" + esc(ringkasPinjaman(data, p)) + "</td><td>" + formatTanggal(p.tanggal) + "<br>" + formatJam(p) + "</td><td>" + esc(namaPengguna(p.userId)) + "</td><td>" + labelStatus(p.status) + "</td></tr>").join("") + "</tbody></table></div></section>";
}

function formCek(data, p, jenis, ui) {
  const barang = p.alat.map(x => { const a = data.alat.find(y => y.id === x.alatId); return { kunci: "alat-" + a.id, nama: a.nama + " ×" + x.jumlah, bantuan: "Kelengkapan: " + a.kelengkapan, maks: x.jumlah }; });
  if (p.studioId) barang.push({ kunci: "studio-" + p.studioId, nama: namaStudio(data, p.studioId), bantuan: "Cek ruangan dan alat yang terpasang", studio: true });
  const kondisi = jenis === "ambil" ? ["Baik dan lengkap", "Kurang lengkap"] : ["Baik dan lengkap", "Kurang lengkap", "Rusak"];
  return '<form id="form-cek" data-id="' + p.id + '" data-jenis="' + jenis + '" novalidate>' + ringkasanSalah(ui.salah, "Catatan belum bisa disimpan") + "<h4>" + (jenis === "ambil" ? "Cek sebelum diserahkan" : "Cek saat kembali") + "</h4>" +
    (jenis === "ambil" ? '<p class="bantuan">Cek di depan peminjam. Alat yang rusak jangan diserahkan; catat di halaman Alat.</p>' : "") +
    barang.map(b => '<fieldset class="cek-barang" data-kunci="' + b.kunci + '"><legend>' + esc(b.nama) + '</legend><p class="bantuan">' + esc(b.bantuan) + '</p><div class="baris-slot"><div class="bidang"><label for="k-' + b.kunci + '">Kondisi</label><select id="k-' + b.kunci + '" name="kondisi" data-aksi-ubah="kondisi">' + kondisi.map(k => "<option>" + k + "</option>").join("") + "</select></div>" +
      (b.studio ? "" : '<div class="bidang unit-rusak" hidden><label for="r-' + b.kunci + '">Unit rusak</label><input type="number" inputmode="numeric" min="1" max="' + b.maks + '" value="1" id="r-' + b.kunci + '" name="rusak"></div>') +
      '<div class="bidang luas"><label for="c-' + b.kunci + '">Catatan (opsional)</label><input id="c-' + b.kunci + '" name="catatan" maxlength="150"></div></div></fieldset>').join("") +
    '<div class="baris-tombol"><button class="tombol utama">' + (jenis === "ambil" ? "Simpan dan serahkan" : "Simpan dan selesaikan") + '</button><button type="button" class="tombol" data-aksi="tutup">Batal</button></div></form>';
}

// Yang harus dikerjakan ada di atas. Kelompok yang kosong tidak ditampilkan.
function halamanSerahTerima(data, waktu, ui) {
  const kelompok = (judul, daftar, aksi) => !daftar.length ? "" : "<section><h2>" + judul + " <small>" + daftar.length + '</small></h2><ul class="daftar-kerja">' + daftar.map(p =>
    "<li>" + barisPinjaman(data, p) + '<div class="kerja-aksi">' + aksi(p) + "</div>" + (ui.id === p.id ? '<div class="kerja-form">' + (ui.mode ? formCek(data, p, ui.mode, ui) : ringkasanSalah(ui.salah, "Belum bisa disimpan")) + "</div>" : "") + "</li>").join("") + "</ul></section>";
  const pilih = status => data.pinjaman.filter(p => p.status === status).sort(urutWaktu);
  const tombol = (p, aksi, label, utama, mati, mode) => '<button type="button" class="tombol' + (utama ? " utama" : "") + '" data-aksi="' + aksi + '" data-id="' + p.id + '"' + (mode ? ' data-mode="' + mode + '" aria-expanded="' + (ui.id === p.id && ui.mode === mode) + '"' : "") + ' aria-label="' + label + " " + p.id + '"' + (mati ? " disabled" : "") + ">" + label + "</button>";
  const terlambat = pilih("terlambat");
  const dipakai = pilih("dipakai");
  const disetujui = pilih("disetujui");
  const lewat = disetujui.filter(p => p.tanggal < waktu.tanggal);
  const hariIni = disetujui.filter(p => p.tanggal === waktu.tanggal);
  const nanti = disetujui.filter(p => p.tanggal > waktu.tanggal);
  const perlu = terlambat.length + lewat.length + hariIni.length + dipakai.length;
  return '<div class="judul"><h1>Serah terima</h1><p>' + (perlu ? perlu + " perlu diurus hari ini. " : "") + "Cek kondisi saat barang diambil dan saat kembali.</p></div>" +
    kelompok("Terlambat kembali", terlambat, p =>
      tombol(p, "buka", "Catat pengembalian", true, false, "kembali") + (p.titipSecurity ? '<p class="bantuan">Dititipkan ke security ' + esc(p.titipSecurity.slice(11)) + ". Kondisi belum dicek.</p>" : tombol(p, "titip", "Dititipkan ke security"))) +
    kelompok("Tidak diambil sampai harinya lewat", lewat, p => tombol(p, "hangus", "Tandai hangus", true)) +
    kelompok("Akan diambil hari ini", hariIni, p =>
      tombol(p, "buka", "Catat pengambilan", true, !sudahMulai(p, waktu), "ambil") + tombol(p, "hangus", "Tandai hangus", false, !sudahMulai(p, waktu)) +
      (sudahMulai(p, waktu) ? "" : '<p class="bantuan">Bisa dicatat mulai ' + jamTeks(p.mulai) + ".</p>")) +
    kelompok("Sedang dipakai", dipakai, p =>
      tombol(p, "buka", "Catat pengembalian", true, false, "kembali") + tombol(p, "terlambat", "Tandai terlambat", false, !sudahSelesai(p, waktu))) +
    (perlu ? "" : '<div class="kosong"><h2>Tidak ada yang perlu diurus hari ini</h2><p>Peminjaman yang sudah disetujui muncul di sini pada harinya.</p></div>') +
    kelompok("Akan diambil di hari lain", nanti, p => '<p class="bantuan">Bisa dicatat pada ' + formatTanggal(p.tanggal) + ".</p>");
}

// Rincian blok kalender yang diketuk laboran.
function rincianBlok(data, id) {
  const p = data.pinjaman.find(x => x.id === id);
  const k = data.kelas.find(x => x.id === id);
  if (!p && !k) return "";
  const isi = p ? barisPinjaman(data, p) : '<div class="kerja-isi"><h3>' + esc(k.matkul) + '</h3><p class="kerja-waktu">' + formatTanggal(k.tanggal) + ", " + formatJam(k) + "</p><p>" + esc(namaStudio(data, k.studioId)) + ", " + esc(k.dosen) + "</p></div>";
  const menunggu = p && p.status === "diajukan";
  return '<div class="panel rincian-blok" id="rincian-blok" tabindex="-1"><h2 class="hanya-pembaca">Rincian jadwal</h2>' + isi + '<div class="baris-tombol">' +
    (p ? '<a class="tombol" href="#/lab/' + (menunggu ? 'pengajuan">Buka di Pengajuan' : 'serah-terima">Buka di Serah terima') + "</a>" : "") +
    '<button type="button" class="tombol" data-aksi="tutup-blok" data-id="' + esc(id) + '">Tutup</button></div></div>';
}

function halamanKelas(data, waktu, tanggal, form, ui) {
  const hasil = ui.hasil;
  const salah = hasil && hasil.salah;
  const tergeser = hasil && !salah.length ? hasil.tergeser : [];
  const mendatang = data.kelas.filter(k => k.tanggal >= waktu.tanggal).sort(urutWaktu);
  return '<div class="judul"><h1>Jadwal kelas</h1><p>Praktik kelas didahulukan. Peminjaman mahasiswa di jam yang sama akan tergeser.</p></div>' +
    '<div class="dua-kolom"><div>' + pemilihTanggal(data, tanggal, waktu) + kalenderStudio(data, tanggal, waktu, "laboran", null, ui.blok) + (ui.blok ? rincianBlok(data, ui.blok) : "") + "</div>" +
    '<form id="form-kelas" class="panel" novalidate><h2>Tambah praktik kelas</h2>' + ringkasanSalah(salah, "Jadwal belum bisa disimpan") +
    bidang("matkul", "Mata kuliah", '<input id="f-matkul" name="matkul" maxlength="60" value="' + esc(form.matkul) + '"' + atributSalah("matkul", salah) + ">", salah) +
    bidang("dosen", "Dosen", '<input id="f-dosen" name="dosen" maxlength="60" value="' + esc(form.dosen) + '"' + atributSalah("dosen", salah) + ">", salah) +
    bidang("studio", "Studio", '<select id="f-studio" name="studioId"' + atributSalah("studio", salah) + ">" + data.studio.map(s => '<option value="' + s.id + '"' + (s.id === form.studioId ? " selected" : "") + ">" + esc(s.nama) + "</option>").join("") + "</select>", salah) +
    bidang("tanggal", "Tanggal pertama", '<input type="date" id="f-tanggal" name="tanggal" value="' + esc(form.tanggal) + '"' + atributSalah("tanggal", salah) + ">", salah) +
    '<div class="baris-slot">' + pilihanJam("mulai", form.mulai, "Mulai", salah) + pilihanJam("selesai", form.selesai, "Selesai", salah) + "</div>" +
    bidang("minggu", "Jumlah pertemuan", '<input type="number" inputmode="numeric" min="1" max="16" id="f-minggu" name="minggu" value="' + esc(form.minggu) + '"' + atributSalah("minggu", salah) + ">", salah, "Lebih dari 1 berarti diulang tiap minggu.") +
    (tergeser.length ? '<div class="konfirmasi" role="alert" tabindex="-1" id="konfirmasi-geser"><p><b>' + tergeser.length + " peminjaman akan tergeser:</b></p><ul>" + tergeser.map(p => "<li>" + p.id + ", " + esc(ringkasPinjaman(data, p)) + ", " + formatTanggal(p.tanggal) + " " + formatJam(p) + "</li>").join("") + '</ul><div class="baris-tombol"><button type="button" class="tombol bahaya" data-aksi="geser-kelas">Simpan dan geser</button><button type="button" class="tombol" data-aksi="batal-geser">Ubah jadwal</button></div></div>'
      : '<button class="tombol utama lebar">Simpan jadwal kelas</button>') + "</form></div>" +
    '<section><h2 id="j-mendatang">Jadwal mendatang</h2>' + (mendatang.length ? '<div class="gulir" tabindex="0" role="region" aria-labelledby="j-mendatang"><table><thead><tr><th>Mata kuliah</th><th>Studio</th><th>Waktu</th><th>Dosen</th><th><span class="hanya-pembaca">Aksi</span></th></tr></thead><tbody>' + mendatang.map(k =>
      "<tr><td>" + esc(k.matkul) + "</td><td>" + esc(namaStudio(data, k.studioId)) + "</td><td>" + formatTanggal(k.tanggal) + "<br>" + formatJam(k) + "</td><td>" + esc(k.dosen) + '</td><td><button type="button" class="tombol kecil" data-aksi="tanya-hapus" data-id="' + k.id + '" aria-label="Hapus ' + esc(k.matkul) + ", " + formatTanggal(k.tanggal) + '" aria-expanded="' + (ui.hapus === k.id) + '">Hapus</button></td></tr>' +
      (ui.hapus === k.id ? '<tr><td colspan="5"><div class="konfirmasi" id="konfirmasi-hapus" tabindex="-1"><p><b>Hapus kelas ' + esc(k.matkul) + ", " + formatTanggal(k.tanggal) + "?</b> Peminjaman yang sudah tergeser tidak ikut kembali.</p>" +
        '<div class="baris-tombol"><button type="button" class="tombol bahaya" data-aksi="hapus-kelas" data-id="' + k.id + '">Ya, hapus</button><button type="button" class="tombol" data-aksi="batal-hapus" data-id="' + k.id + '">Tidak jadi</button></div></div></td></tr>' : "")).join("") + "</tbody></table></div>" : '<p class="bantuan">Belum ada praktik kelas yang dijadwalkan.</p>') + "</section>";
}

const NAMA_CEK = { rutin: "Cek rutin", ambil: "Saat diambil", kembali: "Saat kembali" };
function tabelRiwayat(data, nama, riwayat) {
  return '<div class="gulir" tabindex="0" role="region" aria-label="Riwayat cek ' + esc(nama) + '"><table><thead><tr><th>Waktu</th><th>Jenis</th><th>Kondisi</th><th>Catatan</th></tr></thead><tbody>' + riwayat.map(c => {
    const p = data.pinjaman.find(x => x.id === c.pinjamanId);
    return "<tr><td>" + formatTanggal(c.pada.slice(0, 10)) + ", " + esc(c.pada.slice(11)) + "</td><td>" + NAMA_CEK[c.jenis] + (p ? " (" + p.id + ")" : "") + "</td><td>" + esc(c.kondisi) + (c.unitRusak ? ", " + c.unitRusak + " unit" : "") + "</td><td>" + esc(c.catatan || "-") + "</td></tr>";
  }).join("") + "</tbody></table></div>";
}
// Hasil cek ruangan dari serah terima. Studio tidak punya stok, jadi yang tampil hanya kondisinya.
function daftarCekStudio(data, ui) {
  return '<section><h2>Studio</h2><ul class="daftar-kerja">' + data.studio.map(s => {
    const riwayat = data.cek.filter(c => c.studioId === s.id);
    const terbuka = ui.id === s.id && ui.mode === "riwayat";
    return '<li><div class="kerja-isi"><h3>' + esc(s.nama) + "</h3><p>" + (riwayat.length ? "Terakhir dicek " + formatTanggal(riwayat[0].pada.slice(0, 10)) + ": " + esc(riwayat[0].kondisi.toLowerCase()) : "Belum pernah dicek") + "</p></div>" +
      '<div class="kerja-aksi"><button type="button" class="tombol" data-aksi="buka" data-mode="riwayat" data-id="' + s.id + '" aria-expanded="' + terbuka + '" aria-label="Riwayat ' + esc(s.nama) + '">Riwayat (' + riwayat.length + ")</button></div>" +
      (terbuka ? '<div class="kerja-form">' + (riwayat.length ? tabelRiwayat(data, s.nama, riwayat) : '<p class="bantuan">Belum ada catatan. Hasil cek studio saat serah terima akan muncul di sini.</p>') + "</div>" : "") + "</li>";
  }).join("") + "</ul></section>";
}
function halamanAlatLab(data, waktu, ui) {
  const perlu = data.alat.filter(a => perluDicek(a, data.cek.filter(c => c.alatId === a.id))).length;
  return '<div class="judul"><h1>Alat dan studio</h1><p>' + (perlu ? perlu + " alat perlu dicek ulang. " : "") + 'Stok saat ini, kondisi, dan riwayat pengecekan.</p></div><ul class="daftar-kerja">' + data.alat.map(a => {
    const stok = stokPadaJam(data, a.id, waktu.tanggal, waktu.jam);
    const riwayat = data.cek.filter(c => c.alatId === a.id);
    const terbuka = ui.id === a.id;
    const perluIni = perluDicek(a, riwayat);
    return '<li class="punya-gambar">' + gambarAlat(a.id) + '<div class="kerja-isi"><h2>' + esc(a.nama) + (perluIni ? ' <span class="status status-diajukan">Perlu dicek</span>' : "") + '</h2><p class="alat-baris">' + unitAlat(a, stok) + "<span>" + teksStok(a, stok) + "</span></p><p>" + (riwayat.length ? "Terakhir dicek " + formatTanggal(riwayat[0].pada.slice(0, 10)) + ": " + esc(riwayat[0].kondisi.toLowerCase()) : "Belum pernah dicek") + "</p></div>" +
      '<div class="kerja-aksi"><button type="button" class="tombol' + (perluIni ? " utama" : "") + '" data-aksi="buka" data-mode="rutin" data-id="' + a.id + '" aria-expanded="' + (terbuka && ui.mode === "rutin") + '" aria-label="Cek rutin ' + esc(a.nama) + '">Cek rutin</button><button type="button" class="tombol" data-aksi="buka" data-mode="riwayat" data-id="' + a.id + '" aria-expanded="' + (terbuka && ui.mode === "riwayat") + '" aria-label="Riwayat ' + esc(a.nama) + '">Riwayat (' + riwayat.length + ")</button></div>" +
      (terbuka ? '<div class="kerja-form">' + (ui.mode === "rutin" ? '<form id="form-rutin" data-id="' + a.id + '" novalidate>' + ringkasanSalah(ui.salah, "Catatan belum bisa disimpan") + '<h3>Cek rutin, ' + formatTanggal(waktu.tanggal) + '</h3><div class="baris-slot">' + bidang("unit", "Unit rusak sekarang", '<input type="number" inputmode="numeric" min="0" max="' + a.jumlah + '" id="f-unit" name="unit" value="' + a.rusak + '">', null, "Dari " + a.jumlah + " unit. Isi 0 kalau semua baik.") + '<div class="luas">' + bidang("catatan", "Catatan (opsional)", '<input id="f-catatan" name="catatan" maxlength="150">') + '</div></div><div class="baris-tombol"><button class="tombol utama">Simpan hasil cek</button><button type="button" class="tombol" data-aksi="tutup">Batal</button></div></form>'
        : riwayat.length ? tabelRiwayat(data, a.nama, riwayat) : '<p class="bantuan">Belum ada catatan. Hasil cek rutin dan serah terima akan muncul di sini.</p>') + "</div>" : "") + "</li>";
  }).join("") + "</ul>" + daftarCekStudio(data, ui);
}
