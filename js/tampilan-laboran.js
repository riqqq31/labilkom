// Halaman laboran: pengajuan, serah terima, jadwal kelas, dan alat.

function barisPinjaman(data, p) {
  return '<div class="kerja-isi"><h3>' + esc(ringkasPinjaman(data, p)) + '</h3><p class="kerja-waktu">' + formatTanggal(p.tanggal) + ", " + formatJam(p) + "</p><p>" + esc(namaPengguna(p.userId)) + ", " + esc(p.keperluan) + (p.alat.length ? ". Dipakai: " + esc(p.lokasi).toLowerCase() : "") + '</p><p class="baris-status">' + labelStatus(p.status) + labelMendadak(p) + "<span>" + p.id + "</span></p></div>";
}
function urutWaktu(a, b) {
  return (a.tanggal + jamTeks(a.mulai)).localeCompare(b.tanggal + jamTeks(b.mulai));
}

function halamanPengajuan(data, ui) {
  // Yang lebih dulu mengajukan ditampilkan lebih dulu.
  const menunggu = data.pinjaman.filter(p => p.status === "diajukan").sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  const putus = data.pinjaman.filter(p => p.status !== "diajukan").sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true })).slice(0, 12);
  return '<div class="judul"><h1>Pengajuan</h1><p>' + (menunggu.length ? menunggu.length + " menunggu keputusan, diurutkan dari yang paling dulu masuk." : "Tidak ada yang menunggu.") + "</p></div>" +
    (menunggu.length ? '<ul class="daftar-kerja">' + menunggu.map(p => {
      const terbuka = ui.id === p.id;
      return "<li>" + barisPinjaman(data, p) + '<div class="kerja-aksi"><button type="button" class="tombol utama" data-aksi="setujui" data-id="' + p.id + '" aria-label="Setujui ' + p.id + '">Setujui</button><button type="button" class="tombol" data-aksi="buka" data-mode="tolak" data-id="' + p.id + '" aria-expanded="' + (terbuka && ui.mode === "tolak") + '" aria-label="Tolak ' + p.id + '">Tolak</button></div>' +
        (terbuka ? '<div class="kerja-form">' + ringkasanSalah(ui.salah, "Belum bisa disimpan") + (ui.mode === "tolak" ? '<form id="form-tolak" data-id="' + p.id + '">' + bidang("alasan", "Alasan penolakan", '<input id="f-alasan" name="alasan" maxlength="150">', null, "Alasan ini dikirim ke mahasiswa.") + '<div class="baris-tombol"><button class="tombol bahaya">Tolak pengajuan</button><button type="button" class="tombol" data-aksi="tutup">Batal</button></div></form>' : "") + "</div>" : "") + "</li>";
    }).join("") + "</ul>" : '<div class="kosong"><h2>Semua pengajuan sudah diputuskan</h2><p>Pengajuan baru dari mahasiswa muncul di sini.</p></div>') +
    '<section><h2>Sudah diputuskan</h2><div class="gulir"><table><thead><tr><th>Nomor</th><th>Peminjaman</th><th>Waktu</th><th>Peminjam</th><th>Status</th></tr></thead><tbody>' +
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

function halamanSerahTerima(data, waktu, ui) {
  const kelompok = (judul, kosong, daftar, aksi) => "<section><h2>" + judul + " <small>" + daftar.length + "</small></h2>" + (daftar.length ? '<ul class="daftar-kerja">' + daftar.map(p =>
    "<li>" + barisPinjaman(data, p) + '<div class="kerja-aksi">' + aksi(p) + "</div>" + (ui.id === p.id ? '<div class="kerja-form">' + (ui.mode ? formCek(data, p, ui.mode, ui) : ringkasanSalah(ui.salah, "Belum bisa disimpan")) + "</div>" : "") + "</li>").join("") + "</ul>" : '<p class="bantuan">' + kosong + "</p>") + "</section>";
  const pilih = status => data.pinjaman.filter(p => p.status === status).sort(urutWaktu);
  const tombol = (p, aksi, label, utama, mati, mode) => '<button type="button" class="tombol' + (utama ? " utama" : "") + '" data-aksi="' + aksi + '" data-id="' + p.id + '"' + (mode ? ' data-mode="' + mode + '" aria-expanded="' + (ui.id === p.id && ui.mode === mode) + '"' : "") + ' aria-label="' + label + " " + p.id + '"' + (mati ? " disabled" : "") + ">" + label + "</button>";
  return '<div class="judul"><h1>Serah terima</h1><p>Cek kondisi saat barang diambil dan saat kembali.</p></div>' +
    kelompok("Terlambat kembali", "Tidak ada yang terlambat.", pilih("terlambat"), p =>
      tombol(p, "buka", "Catat pengembalian", true, false, "kembali") + (p.titipSecurity ? '<p class="bantuan">Dititipkan ke security ' + esc(p.titipSecurity.slice(11)) + ". Kondisi belum dicek.</p>" : tombol(p, "titip", "Dititipkan ke security"))) +
    kelompok("Sedang dipakai", "Tidak ada yang sedang dipakai.", pilih("dipakai"), p =>
      tombol(p, "buka", "Catat pengembalian", true, false, "kembali") + tombol(p, "terlambat", "Tandai terlambat", false, !sudahSelesai(p, waktu))) +
    kelompok("Akan diambil", "Belum ada peminjaman yang disetujui.", pilih("disetujui"), p => {
      const hariIni = p.tanggal === waktu.tanggal;
      return tombol(p, "buka", "Catat pengambilan", true, !hariIni, "ambil") + tombol(p, "hangus", "Tandai hangus", false, !sudahMulai(p, waktu)) +
        (p.tanggal > waktu.tanggal ? '<p class="bantuan">Bisa dicatat pada ' + formatTanggal(p.tanggal) + ".</p>" : "");
    });
}

function halamanKelas(data, waktu, tanggal, form, hasil) {
  const salah = hasil && hasil.salah;
  const tergeser = hasil && !salah.length ? hasil.tergeser : [];
  const mendatang = data.kelas.filter(k => k.tanggal >= waktu.tanggal).sort(urutWaktu);
  return '<div class="judul"><h1>Jadwal kelas</h1><p>Praktik kelas didahulukan. Peminjaman mahasiswa di jam yang sama akan tergeser.</p></div>' +
    '<div class="dua-kolom"><div>' + pemilihTanggal(tanggal, waktu) + kalenderStudio(data, tanggal, waktu, "laboran") + "</div>" +
    '<form id="form-kelas" class="panel" novalidate><h2>Tambah praktik kelas</h2>' + ringkasanSalah(salah, "Jadwal belum bisa disimpan") +
    bidang("matkul", "Mata kuliah", '<input id="f-matkul" name="matkul" maxlength="60" value="' + esc(form.matkul) + '"' + atributSalah("matkul", salah) + ">", salah) +
    bidang("dosen", "Dosen", '<input id="f-dosen" name="dosen" maxlength="60" value="' + esc(form.dosen) + '"' + atributSalah("dosen", salah) + ">", salah) +
    bidang("studio", "Studio", '<select id="f-studio" name="studioId"' + atributSalah("studio", salah) + ">" + data.studio.map(s => '<option value="' + s.id + '"' + (s.id === form.studioId ? " selected" : "") + ">" + esc(s.nama) + "</option>").join("") + "</select>", salah) +
    bidang("tanggal", "Tanggal pertama", '<input type="date" id="f-tanggal" name="tanggal" value="' + esc(form.tanggal) + '"' + atributSalah("tanggal", salah) + ">", salah) +
    '<div class="baris-slot">' + pilihanJam("mulai", form.mulai, "Mulai", salah) + pilihanJam("selesai", form.selesai, "Selesai", salah) + "</div>" +
    bidang("minggu", "Jumlah pertemuan", '<input type="number" inputmode="numeric" min="1" max="16" id="f-minggu" name="minggu" value="' + esc(form.minggu) + '"' + atributSalah("minggu", salah) + ">", salah, "Lebih dari 1 berarti diulang tiap minggu.") +
    (tergeser.length ? '<div class="konfirmasi" role="alert" tabindex="-1" id="konfirmasi-geser"><p><b>' + tergeser.length + " peminjaman akan tergeser:</b></p><ul>" + tergeser.map(p => "<li>" + p.id + ", " + esc(ringkasPinjaman(data, p)) + ", " + formatTanggal(p.tanggal) + " " + formatJam(p) + "</li>").join("") + '</ul><div class="baris-tombol"><button type="button" class="tombol bahaya" data-aksi="geser-kelas">Simpan dan geser</button><button type="button" class="tombol" data-aksi="batal-geser">Ubah jadwal</button></div></div>'
      : '<button class="tombol utama lebar">Simpan jadwal kelas</button>') + "</form></div>" +
    '<section><h2>Jadwal mendatang</h2>' + (mendatang.length ? '<div class="gulir"><table><thead><tr><th>Mata kuliah</th><th>Studio</th><th>Waktu</th><th>Dosen</th><th><span class="hanya-pembaca">Aksi</span></th></tr></thead><tbody>' + mendatang.map(k =>
      "<tr><td>" + esc(k.matkul) + "</td><td>" + esc(namaStudio(data, k.studioId)) + "</td><td>" + formatTanggal(k.tanggal) + "<br>" + formatJam(k) + "</td><td>" + esc(k.dosen) + '</td><td><button type="button" class="tombol kecil" data-aksi="hapus-kelas" data-id="' + k.id + '" aria-label="Hapus ' + esc(k.matkul) + ", " + formatTanggal(k.tanggal) + '">Hapus</button></td></tr>').join("") + "</tbody></table></div>" : '<p class="bantuan">Belum ada praktik kelas yang dijadwalkan.</p>') + "</section>";
}

const NAMA_CEK = { rutin: "Cek rutin", ambil: "Saat diambil", kembali: "Saat kembali" };
function halamanAlatLab(data, waktu, ui) {
  return '<div class="judul"><h1>Alat</h1><p>Stok saat ini, kondisi, dan riwayat pengecekan.</p></div><ul class="daftar-kerja">' + data.alat.map(a => {
    const stok = stokPadaJam(data, a.id, waktu.tanggal, waktu.jam);
    const riwayat = data.cek.filter(c => c.alatId === a.id);
    const terbuka = ui.id === a.id;
    return '<li><div class="kerja-isi"><h3>' + esc(a.nama) + '</h3><p class="alat-baris">' + unitAlat(a, stok) + "<span>" + teksStok(a, stok) + "</span></p><p>" + (riwayat.length ? "Terakhir dicek " + formatTanggal(riwayat[0].pada.slice(0, 10)) + ": " + esc(riwayat[0].kondisi.toLowerCase()) : "Belum pernah dicek") + "</p></div>" +
      '<div class="kerja-aksi"><button type="button" class="tombol utama" data-aksi="buka" data-mode="rutin" data-id="' + a.id + '" aria-expanded="' + (terbuka && ui.mode === "rutin") + '" aria-label="Cek rutin ' + esc(a.nama) + '">Cek rutin</button><button type="button" class="tombol" data-aksi="buka" data-mode="riwayat" data-id="' + a.id + '" aria-expanded="' + (terbuka && ui.mode === "riwayat") + '" aria-label="Riwayat ' + esc(a.nama) + '">Riwayat (' + riwayat.length + ")</button></div>" +
      (terbuka ? '<div class="kerja-form">' + (ui.mode === "rutin" ? '<form id="form-rutin" data-id="' + a.id + '" novalidate>' + ringkasanSalah(ui.salah, "Catatan belum bisa disimpan") + '<h4>Cek rutin, ' + formatTanggal(waktu.tanggal) + '</h4><div class="baris-slot">' + bidang("unit", "Unit rusak sekarang", '<input type="number" inputmode="numeric" min="0" max="' + a.jumlah + '" id="f-unit" name="unit" value="' + a.rusak + '">', null, "Dari " + a.jumlah + " unit. Isi 0 kalau semua baik.") + '<div class="luas">' + bidang("catatan", "Catatan (opsional)", '<input id="f-catatan" name="catatan" maxlength="150">') + '</div></div><div class="baris-tombol"><button class="tombol utama">Simpan hasil cek</button><button type="button" class="tombol" data-aksi="tutup">Batal</button></div></form>'
        : riwayat.length ? '<div class="gulir"><table><thead><tr><th>Waktu</th><th>Jenis</th><th>Kondisi</th><th>Catatan</th></tr></thead><tbody>' + riwayat.map(c => "<tr><td>" + formatTanggal(c.pada.slice(0, 10)) + ", " + esc(c.pada.slice(11)) + "</td><td>" + NAMA_CEK[c.jenis] + (c.pinjamanId ? " (" + c.pinjamanId + ")" : "") + "</td><td>" + esc(c.kondisi) + (c.unitRusak ? ", " + c.unitRusak + " unit" : "") + "</td><td>" + esc(c.catatan || "-") + "</td></tr>").join("") + "</tbody></table></div>" : '<p class="bantuan">Belum ada catatan. Hasil cek rutin dan serah terima akan muncul di sini.</p>') + "</div>" : "") + "</li>";
  }).join("") + "</ul>";
}
