/* =====================================================================
   PENGATURAN — ubah bagian ini saja.
   Peta Google (untuk Akad dan Resepsi), pilih salah satu cara:
   1) mapEmbed : tempel kode <iframe ...> atau alamat src dari
      Google Maps → Bagikan → Sematkan peta → Salin HTML.
   2) mapQuery : tulis nama tempat/alamat, mis. "Gedung Serbaguna Panyabungan".
   3) mapLink  : (opsional) tautan "Bagikan" dari Google Maps untuk tombol.
   Jika ketiganya kosong, tampil kotak kosong bertuliskan "Peta menyusul".
   ===================================================================== */
var CONFIG = {
  countdownTo: "2026-12-25T08:00:00+07:00",
  /* Amplop digital: ganti dengan data rekening sebenarnya. Hapus satu baris {…} jika tidak dipakai. */
  gifts: [
    { bank: "BRI", number: "109701091466500", name: "a.n. Lia sari hasibuan" },
    { bank: "DANA", number: "082231822560", name: "a.n. Viqi candra" },
  ],
  musicUrl:
    "assets/audio/musik.mp3" /* alamat file .mp3 (opsional); tombol musik muncul jika diisi */,
  events: {
    akad: {
      time: "Pukul 14.00 WIB s.d. selesai",
      venue: "Kediaman Mempelai Perempuan",
      address: "Banjar Raja, Pasar Sibuhuan",
      mapEmbed:
        "https://maps.google.com/maps?q=1.05055832862854,99.72972106933594&z=17&hl=id&output=embed",
      mapQuery: "",
      mapLink:
        "https://www.google.com/maps?q=1.05055832862854,99.72972106933594&z=17&hl=id",
      start: "2026-12-25T08:00:00+07:00",
      end: "2026-12-25T11:00:00+07:00",
    },
    resepsi: {
      time: "Pukul 08.00 WIB s.d. selesai",
      venue: "Lokasi Resepsi",
      address: "Banjar Raja, Pasar Sibuhuan",
      mapEmbed:
        "https://maps.google.com/maps?q=1.05055832862854,99.72972106933594&z=17&hl=id&output=embed",
      mapQuery: "",
      mapLink:
        "https://www.google.com/maps?q=1.05055832862854,99.72972106933594&z=17&hl=id",
      start: "2026-12-26T11:00:00+07:00",
      end: "2026-12-26T15:00:00+07:00",
    },
  },
};
