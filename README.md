# Prototype peminjaman studio dan alat Lab Ilkom

Buka `index.html` di Chrome atau Edge. Tidak perlu instalasi, server, atau internet.

## Akun demo

Password semuanya `demo123`.

| Username | Peran |
|---|---|
| mhs1 | Mahasiswa |
| mhs2 | Mahasiswa |
| laboran | Laboran |

Mahasiswa dan laboran bisa dibuka berdampingan di dua tab pada browser yang sama. Data tidak tersinkron ke perangkat lain.

## Sebelum menguji

1. Buka **Alat bantu uji** di bagian bawah halaman.
2. Atur waktu simulasi ke hari Senin pukul 08.00, lalu klik **Pakai waktu ini**.
3. Klik **Isi ulang data demo**.

Dengan urutan ini, data contohnya jatuh di hari yang sama setiap kali diuji:

| Hari | Isi awal |
|---|---|
| Senin | mhs1 meminjam ruang meeting dan 1 kabel HDMI, 14.00-15.00, disetujui |
| Rabu | mhs2 meminjam studio radio, 10.00-12.00, disetujui |
| Rabu | mhs2 meminjam 2 kamera, 13.00-15.00, disetujui |
| Rabu | Kelas Teknik Kamera di studio TV, 10.00-12.00 |
| Kamis | mhs2 mengajukan studio foto dan 1 softbox, 09.00-11.00, menunggu |
| Kamis | Kelas Produksi Radio di studio radio, 13.00-15.00 |

Petunjuk untuk skenario yang butuh persiapan:

- **TC-04:** buka Alat, pilih Rabu 13.00-14.00, lalu bandingkan dengan jam lain.
- **TC-06:** ajukan studio radio pada Rabu 10.00-12.00.
- **TC-07:** ajukan 2 kamera pada Rabu 13.00-14.00 lewat formulir pengajuan.
- **TC-08:** ajukan untuk hari Sabtu, pengajuannya ditolak. Lalu buka pilihan jam: mulai hanya 09.00-15.00 dan selesai hanya 10.00-16.00, jadi pukul 17.00 tidak bisa dipilih.
- **TC-09:** ajukan slot kosong untuk hari Selasa.
- **TC-13:** sebagai laboran, tambah kelas di studio radio pada Rabu 10.00-12.00.
- **TC-14:** atur waktu simulasi ke Senin 14.05, lalu catat pengambilan P-001 sebagai laboran. Sebelum pukul 14.00 tombolnya belum aktif. Setelah dikembalikan, catatannya ada di halaman Alat, tombol **Riwayat** pada Kabel HDMI dan Ruang meeting.
- **TC-17:** di Chrome tekan F12, pilih tampilan perangkat, lalu isi lebar 360.
- **TC-18:** login sebagai mhs1, lalu ganti akhir alamat menjadi `#/lab/pengajuan`.

## Isi folder

| File | Isi |
|---|---|
| `js/data.js` | Akun, studio, alat, dan data contoh |
| `js/aturan.js` | Aturan jam, H-2, bentrok, stok, dan prioritas kelas |
| `js/penyimpanan.js` | Login, penyimpanan di browser, dan perubahan status |
| `js/tampilan-*.js` | Halaman bersama, mahasiswa, dan laboran |
| `js/aplikasi.js` | Perpindahan halaman, tombol, dan formulir |
| `js/gambar-alat.js` | Ilustrasi alat yang bergerak |
| `css/gaya.css` | Tampilan |

Untuk mengganti daftar alat, ubah `DAFTAR_ALAT` di `js/data.js`, lalu klik **Isi ulang data demo**. Alat baru memakai gambar kotak sampai ilustrasinya ditambahkan di `js/gambar-alat.js` dengan `id` yang sama.

## Batasan

- Login hanya untuk demo. Password tersimpan di kode, jadi jangan dipakai untuk data asli.
- Notifikasi hanya muncul di dalam aplikasi, tidak dikirim lewat email atau WhatsApp.
- Peminjaman hangus dan terlambat ditandai manual oleh laboran.

Font Schibsted Grotesk memakai SIL Open Font License (`font/LISENSI-FONT.txt`). Ikon dari Lucide, lisensi ISC.
