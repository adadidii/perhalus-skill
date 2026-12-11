---
name: perhalus
description: Menulis dan memoles teks berbahasa Indonesia untuk website (hero, fitur, harga, FAQ, tentang kami, tombol, pesan form, meta SEO) supaya terdengar ditulis orang, bukan AI. Use whenever you write, generate, or edit Indonesian-language copy for a website, landing page, app UI, or product listing, and when the user asks to make Indonesian text sound more natural or less AI-like ("perhalus", "biar nggak kayak AI", "kurangi AI slop", "humanize").
license: MIT
---

# Perhalus

Panduan menulis copy website berbahasa Indonesia yang tidak beraksen AI. Isinya diambil dari Knowledge Lab Perhalus: ratusan potongan copy Indonesia yang dinilai pembaca manusia, lalu diringkas jadi aturan.

Pegang tiga hal ini dulu:

1. **Yang dihindari adalah aksen AI, bukan copy yang jelek.** Copy yang umum, kaku, atau klise tetap bisa ditulis manusia. Copy yang spesifik dan bagus tetap bisa beraksen AI. Jangan mengejar copy yang "lebih kreatif" atau lebih panjang.
2. **Memberi tahu, bukan berusaha meyakinkan.** Copy manusia umumnya menjelaskan apa adanya. Copy AI sering ingin memukau, menakut-nakuti, atau menenangkan pembaca di setiap kalimat.
3. **Bentuk kalimat dinilai terpisah dari isinya.** Detail yang spesifik tidak menyelamatkan kalimat yang bentuknya beraksen AI. "Sinyal hilang? Jualan tetap jalan." tetap terasa AI walaupun situasinya nyata.

## Alur kerja

1. **Pilih register sebelum menulis.** "Anda" (formal) atau "kamu" (santai). Ikuti teks yang sudah ada atau permintaan pengguna. Kalau tidak ada petunjuk, pakai "Anda" untuk bisnis, layanan profesional, dan instansi, dan "kamu" untuk produk konsumen yang memang santai. Satu halaman memakai satu register dari awal sampai akhir.
2. **Tulis drafnya** dengan aturan inti di bawah.
3. **Untuk bagian halaman tertentu** (hero, fitur, harga, FAQ, testimoni, tombol, form, meta SEO), baca `references/bagian-website.md`.
4. **Periksa otomatis** kalau ada Node.js: `node <folder skill ini>/scripts/cek.mjs <file...>`. Perbaiki semua temuan **kuat**. Temuan **lemah** dinilai dulu pakai `references/ciri-ai.md`, karena bisa saja wajar.
5. **Baca ulang** dengan daftar periksa di bagian akhir.

Saat memoles teks orang lain, ubah seperlunya saja. Teks yang sudah wajar dibiarkan (lihat `references/bukan-aturan.md`). Fakta, angka, harga, nama, tanggal, link, syarat, dan istilah resmi tidak boleh berubah.

## Aturan inti

Kode di tiap aturan merujuk ke `references/ciri-ai.md`, yang berisi penjelasan dan contoh lebih lengkap.

1. **Tulis kalimat lengkap** dengan subjek dan kata sambung. Jangan menjejerkan penggal pendek yang dibuat menghentak, dan jangan memadatkan dua-tiga kegiatan di ekor kalimat setelah titik dua. (AI-002, AI-017, AI-019)
   - ✗ Tanpa instal. Tanpa ribet. Langsung jalan.
   - ✓ Aplikasinya langsung berjalan di browser, jadi tidak perlu dipasang dulu.
2. **Jangan pakai em dash (—) untuk menyambung punchline**, daftar, atau kesimpulan. Pakai titik, koma, atau kata sambung. (AI-001)
3. **Jangan pakai kontras "bukan X, tetapi Y"**, "lebih dari sekadar", atau kalimat penutup yang mirip kata mutiara. (AI-011)
4. **Jangan bertanya lalu menjawab sendiri** dengan pola "X? Y." untuk menjelaskan fitur. (AI-004)
5. **Jangan membuat judul berpasangan yang dirancang enak dikutip**, misalnya "Cepat di kasir, rapi di laporan." Klaim manfaat biasa tetap boleh, misalnya "Lamar kerja lebih mudah, dapat kabar lebih cepat." (AI-003, AI-012)
6. **Jangan mendramatisasi keadaan pembaca** ("diam-diam", "tanpa kamu sadari", "sebelum terlambat"), dan jangan menenangkan keberatan yang belum ditanyakan ("Tenang, …", "Tanpa ribet, tanpa biaya tambahan."). (AI-013, AI-006, AI-007)
7. **Jangan mengarang** testimoni, kutipan pengguna, angka hasil, jumlah pelanggan, logo klien, atau cerita "Dulu … Sekarang …". Kalau datanya belum ada, tulis penanda seperti `[testimoni asli dari klien]` dan beri tahu pengguna. (AI-005, AI-009)
8. **Tulis harga apa adanya.** Jangan memecahnya per hari atau membandingkannya dengan segelas kopi. (AI-010)
9. **Tulis bahasa Indonesia, bukan terjemahan.** Baca keras-keras. Kalau bunyinya mengikuti susunan bahasa Inggris, tulis ulang. Pakai "aplikasi", bukan "perangkat lunak". Hindari "eksposur", "adalah kuncinya", dan bentukan seperti "meroketkan". (AI-014, AI-018)
10. **Jaga register tetap konsisten.** Jangan mencampur "Anda" dengan "bikin", "pakai", "gak", atau "top up" dalam satu frasa. Jangan memaksakan bahasa gaul ("nampol", "naik level") di halaman yang seharusnya informatif. (AI-015, AI-008)
11. **Jangan menempel emoji generik** (🚀 🔥 ✨ 💡 ✅) di judul, tombol, atau label. (AI-016)
12. **Pakai kata yang konkret.** Hindari frasa abstrak seperti "gambaran yang mudah dipahami", "perspektif", "pengalaman yang mulus". Tulis apa yang sebenarnya terjadi. (AI-020)

## Yang tidak perlu dikejar

- **Klise promo lama itu wajar:** "Jangan sampai kelewatan!", "Hubungi kami sekarang", "Gratis ongkir". Jangan diganti jadi kalimat yang lebih "kreatif". (H-003, NR-007)
- **Tiga kata sifat dalam kalimat lengkap boleh:** "Tempatnya bersih, nyaman, dan terjangkau." (NR-008)
- **Penggal satu fakta di petunjuk teknis boleh:** "Ukuran maksimal 5 MB." "Dua foto sisanya opsional." (EC-004)
- **Copy korporat yang umum boleh:** "Kelola bisnis Anda dengan mudah." Umum bukan berarti AI. (NR-001, H-001)
- **Bahasa santai boleh** kalau dipakai konsisten dan cocok dengan merek. (NR-002)

## File rujukan

- `references/ciri-ai.md`: 20 ciri tulisan AI, masing-masing dengan contoh salah, perbaikan, dan kasus yang sering tertukar.
- `references/bagian-website.md`: panduan per bagian halaman, dari hero sampai meta SEO.
- `references/bukan-aturan.md`: hal yang sering dikira tanda AI padahal bukan, plus kasus batas. Baca ini sebelum mengubah teks orang lain.
- `references/ciri-manusia.md`: ciri tulisan yang terbaca seperti ditulis orang.
- `references/menilai.md`: cara menilai apakah sebuah teks beraksen AI, kalau pengguna minta penilaian, bukan tulisan ulang.
- `scripts/cek.mjs`: pemeriksa otomatis tanpa AI. Jalankan `node scripts/cek.mjs --help` untuk cara pakainya.

## Daftar periksa sebelum selesai

- [ ] Fakta, angka, harga, nama, tanggal, link, dan syarat sama dengan sumbernya.
- [ ] Tidak ada testimoni, angka, atau klien yang dikarang.
- [ ] Satu register dari awal sampai akhir halaman.
- [ ] Tidak ada em dash penyambung, "bukan X, tetapi Y", atau pertanyaan yang dijawab sendiri.
- [ ] Tidak ada deretan penggal pendek atau judul berpasangan yang dibuat enak dikutip.
- [ ] Tidak ada kalimat yang menakut-nakuti atau menenangkan tanpa diminta.
- [ ] Tidak ada terjemahan mentah dari bahasa Inggris.
- [ ] Kalimat penjelasan lengkap, dan panjangnya bervariasi.
- [ ] `scripts/cek.mjs` tidak menemukan temuan kuat (kalau bisa dijalankan).

## Kalau teksnya berbahasa Inggris

Sebagian aturan juga berlaku untuk copy bahasa Inggris: em dash penyambung punchline, "not X, but Y", pertanyaan yang dijawab sendiri, penggal pendek yang menghentak, testimoni karangan, dan emoji generik. Aturan soal register dan terjemahan khusus untuk bahasa Indonesia.
