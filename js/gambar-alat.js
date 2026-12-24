// Ilustrasi alat, dibuat khusus untuk web ini. Warnanya mengikuti css/gaya.css.
// Kuncinya sama dengan "id" di DAFTAR_ALAT. Alat yang belum punya gambar memakai "umum".
// Bagian yang memakai kelas "g-..." bergerak sekali saat halaman dibuka atau saat baris disentuh.
const GAMBAR_ALAT = {
  kamera:
    '<path class="tinta" d="M34 34l5-9h18l5 9z"/><rect class="tinta" x="14" y="33" width="68" height="44" rx="7"/><rect class="biru" x="14" y="43" width="68" height="6"/>' +
    '<circle class="putih" cx="48" cy="56" r="17"/><g class="g-lensa"><circle class="biru" cx="48" cy="56" r="13"/><circle class="tinta" cx="48" cy="56" r="7"/><circle class="putih" cx="44" cy="51" r="2.5"/></g>' +
    '<rect class="kuning" x="68" y="36" width="9" height="5" rx="1.5"/><path class="kuning g-kilat" d="M76 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>',
  tripod:
    '<g class="garis-tinta"><path class="g-kaki-kiri" d="M48 42L26 84"/><path class="g-kaki-kanan" d="M48 42l22 42"/><path d="M48 42v38"/></g>' +
    '<rect class="biru" x="41" y="36" width="14" height="12" rx="3"/><g class="g-kepala"><rect class="tinta" x="45" y="24" width="6" height="14"/><rect class="tinta" x="32" y="17" width="32" height="8" rx="3"/><path class="garis-biru" d="M62 25l14 8"/><circle class="hijau" cx="48" cy="13" r="4"/></g>',
  lampu:
    '<path class="garis-tinta" d="M48 58v26M36 84h24"/><rect class="tinta" x="16" y="16" width="64" height="42" rx="6"/><g class="kuning">' +
    [0, 1, 2].map(b => [0, 1, 2, 3, 4].map(k => '<circle class="g-led" style="--n:' + (k + b) + '" cx="' + (26 + k * 11) + '" cy="' + (26 + b * 11) + '" r="3.6"/>').join("")).join("") + "</g>",
  softbox:
    '<path class="garis-tinta" d="M62 48v36M50 84h24"/><path class="tinta" d="M44 12l30 24v16L44 68z"/><rect class="biru" x="72" y="37" width="14" height="14" rx="3"/>' +
    '<rect class="tinta" x="16" y="10" width="34" height="60" rx="5"/><rect class="putih" x="21" y="15" width="24" height="50" rx="2"/><rect class="kuning g-cahaya" x="21" y="15" width="24" height="50" rx="2"/>',
  mic:
    '<path class="garis-tinta" d="M30 42v4a18 18 0 0 0 36 0v-4M48 64v18M34 83h28"/><rect class="biru" x="36" y="12" width="24" height="44" rx="12"/><path class="garis-putih" d="M42 25h12M42 32h12M42 39h12"/>' +
    '<g class="garis-hijau"><path class="g-suara" d="M22 26a18 18 0 0 0 0 18M74 26a18 18 0 0 1 0 18"/><path class="g-suara g-telat" d="M14 20a30 30 0 0 0 0 30M82 20a30 30 0 0 1 0 30"/></g>',
  hdmi:
    '<rect class="biru" x="70" y="24" width="34" height="48" rx="6"/><path class="tinta" d="M70 37h10v22H70z"/><g class="g-colok"><path class="garis-tinta tebal" d="M-14 78C14 78 4 48 32 48"/><rect class="tinta" x="28" y="34" width="28" height="28" rx="5"/><path class="abu" d="M56 40h16v11l-4 5H56z"/><path class="garis-putih" d="M37 43v10M44 43v10"/></g>' +
    '<circle class="hijau g-nyala" cx="84" cy="32" r="4"/>',
  umum:
    '<path class="biru" d="M18 40h60v38a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z"/><path class="tinta g-tutup" d="M14 28h68v13H14z"/><rect class="kuning" x="40" y="48" width="16" height="9" rx="2"/>'
};
function gambarAlat(id) {
  return '<svg class="gambar-alat" viewBox="0 0 96 96" aria-hidden="true">' + (GAMBAR_ALAT[id] || GAMBAR_ALAT.umum) + "</svg>";
}
