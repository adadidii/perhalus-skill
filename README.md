# Perhalus

Skill gratis untuk agen AI supaya copy website berbahasa Indonesia yang dibuatnya tidak terdengar seperti tulisan AI.

Kalau kamu membuat website dengan Claude Code, Cursor, Codex, atau agen lain, teks yang dihasilkan sering punya "aksen AI": penggal pendek yang menghentak ("Tanpa instal. Tanpa ribet. Langsung jalan."), kontras "bukan X, tetapi Y", em dash di mana-mana, pertanyaan yang dijawab sendiri, sampai testimoni karangan. Perhalus memberi agen panduan untuk menghindari semua itu.

Isinya diambil dari Knowledge Lab Perhalus, yaitu kumpulan potongan copy Indonesia yang dinilai pembaca manusia lalu diringkas jadi aturan.

## Isi

```
perhalus/
├── SKILL.md                    aturan inti, alur kerja, daftar periksa
├── references/
│   ├── ciri-ai.md              20 ciri tulisan AI, dengan contoh dan perbaikannya
│   ├── bagian-website.md       panduan per bagian: hero, fitur, harga, FAQ, tombol, form, meta SEO
│   ├── bukan-aturan.md         hal yang sering dikira tanda AI padahal bukan
│   ├── ciri-manusia.md         ciri tulisan yang terbaca seperti ditulis orang
│   └── menilai.md              cara menilai teks kalau diminta penilaian
└── scripts/
    └── cek.mjs                 pemeriksa otomatis tanpa AI (perlu Node.js 18+)

dist/
├── perhalus-ringkas.md         satu file, untuk ditempel ke instruksi proyek
└── perhalus-lengkap.md         satu file berisi semuanya
```

## Cara pasang

### Agen yang mendukung Agent Skills (Claude Code, Claude.ai, dan lainnya)

Salin folder `perhalus/` ke folder skill agenmu.

**Claude Code**, untuk semua proyek:

```bash
git clone https://github.com/adadidii/perhalus-skill.git
cp -r perhalus-skill/perhalus ~/.claude/skills/
```

Atau hanya untuk satu proyek: salin ke `.claude/skills/perhalus/` di dalam proyek itu.

**Claude.ai**: kompres folder `perhalus/` jadi file zip, lalu unggah di pengaturan Skills.

Setelah terpasang, agen akan memakai skill ini sendiri saat menulis copy website berbahasa Indonesia. Kamu juga bisa memintanya langsung: "pakai skill perhalus untuk halaman ini".

### Agen atau builder lain (Cursor, Codex, Lovable, v0, Bolt, dan sejenisnya)

Tempel isi `dist/perhalus-ringkas.md` ke instruksi proyek, aturan proyek, atau custom knowledge di tool yang kamu pakai. Kalau tempatnya cukup luas, pakai `dist/perhalus-lengkap.md`.

## Pemeriksa otomatis

`cek.mjs` menandai pola yang bisa dikenali dari bentuk teks, tanpa memanggil AI. Bisa membaca HTML, JSX/TSX, Vue, Svelte, Astro, Markdown, JSON, dan teks biasa.

```bash
node perhalus/scripts/cek.mjs index.html src/components/Hero.tsx
```

```
index.html:12  KUAT   AI-002  "Tanpa instal. Tanpa ribet. Langsung jalan."
    Deretan penggal pendek yang dibuat menghentak. Gabungkan jadi kalimat lengkap ...
index.html:18  KUAT   AI-004  "Sinyal hilang? Tetap jalan."
    Pola tanya-jawab "X? Y." untuk menjelaskan fitur. ...
```

Temuan **kuat** hampir selalu perlu diperbaiki. Temuan **lemah** perlu dinilai dulu, karena bisa saja wajar. Exit code bernilai 1 kalau ada temuan kuat, jadi bisa dipasang di CI. Opsi lain: `--json`, `--kuat`, `--help`.

Pemeriksa ini tidak menangkap semuanya. Ciri seperti terjemahan mentah dari bahasa Inggris tetap perlu dibaca sendiri, dan karena itulah skill-nya tetap dibutuhkan.

## Untuk pengembang

```bash
node tools/uji-cek.mjs    # tes pemeriksa
node tools/gabung.mjs     # buat ulang dist/ setelah mengubah isi skill
```

## Lisensi

MIT. Bebas dipakai, diubah, dan dibagikan, termasuk untuk keperluan komersial.
