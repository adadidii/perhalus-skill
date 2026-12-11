# Perhalus

Perhalus adalah skill gratis untuk agen AI. Skill ini membantu agen menulis copy website berbahasa Indonesia yang tidak terdengar seperti tulisan AI.

Saat menulis teks website, agen seperti Claude Code, Codex, atau Cursor sering menghasilkan pola yang terasa seperti tulisan mesin. Contohnya penggal pendek yang dibuat menghentak, em dash untuk menyambung punchline, pertanyaan yang dijawab sendiri, susunan kalimat yang mengikuti bahasa Inggris, dan testimoni yang dikarang. Perhalus memberi agen aturan untuk menghindari pola tersebut.

Aturannya berasal dari Knowledge Hub Perhalus. Di sana, para copywriter menilai potongan copy berbahasa Indonesia dan membandingkan tulisan AI dengan copywriting dari sebelum ada AI. Hasil penilaian itu diringkas menjadi 45 aturan (knowledge-v0.6).

Situs: [perhalus.com](https://perhalus.com)

## Isi repositori

```
perhalus/
├── SKILL.md                    aturan inti, alur kerja, dan daftar periksa
├── references/
│   ├── ciri-ai.md              20 ciri tulisan AI, dengan contoh dan perbaikannya
│   ├── bagian-website.md       panduan per bagian: hero, fitur, harga, FAQ, tombol, form, meta SEO
│   ├── bukan-aturan.md         hal yang sering dikira tanda AI padahal bukan
│   ├── ciri-manusia.md         ciri tulisan yang terbaca seperti ditulis orang
│   └── menilai.md              cara menilai teks kalau pengguna meminta penilaian
└── scripts/
    └── cek.mjs                 pemeriksa otomatis tanpa AI (memerlukan Node.js 18 atau lebih baru)

dist/
├── perhalus-ringkas.md         satu file untuk ditempel ke instruksi proyek
└── perhalus-lengkap.md         satu file yang berisi semuanya
```

## Cara memasang

### Dengan perintah `skills` (semua agen)

```bash
npx skills add adadidii/perhalus-skill
```

Perintah ini memasang skill untuk agen yang terdeteksi di komputer Anda. Untuk memilih agen tertentu, tambahkan `-a`, misalnya `-a claude-code -a codex`. Untuk memasangnya di semua proyek, tambahkan `-g`. Perintah ini memerlukan Node.js.

### Secara manual

Unduh repositori ini, lalu salin folder `perhalus/` ke folder skill agen Anda. Contoh untuk Claude Code di semua proyek:

```bash
git clone https://github.com/adadidii/perhalus-skill.git
cp -r perhalus-skill/perhalus ~/.claude/skills/
```

Folder skill untuk agen lain:

| Agen | Untuk semua proyek | Untuk satu proyek |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Antigravity | `~/.gemini/config/skills/` | `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` | `.agents/skills/` |
| Cursor | `~/.cursor/skills/` | `.agents/skills/` |
| GitHub Copilot | `~/.copilot/skills/` | `.agents/skills/` |

Untuk Claude.ai, kompres folder `perhalus/` menjadi file zip, lalu unggah di pengaturan Skills.

### Builder lain (Lovable, v0, Bolt, dan sejenisnya)

Tempel isi `dist/perhalus-ringkas.md` ke instruksi proyek, aturan proyek, atau custom knowledge di tool yang Anda gunakan. Kalau tempatnya cukup luas, gunakan `dist/perhalus-lengkap.md`.

## Cara menggunakan

Setelah terpasang, agen akan membuka skill ini sendiri saat menulis copy website berbahasa Indonesia. Anda juga bisa memintanya langsung dengan perintah "gunakan skill perhalus untuk halaman ini".

## Pemeriksa otomatis

`cek.mjs` menandai pola AI yang bisa dikenali dari bentuk teks. Pemeriksa ini tidak memanggil AI dan bisa membaca HTML, JSX/TSX, Vue, Svelte, Astro, Markdown, JSON, serta teks biasa.

```bash
node perhalus/scripts/cek.mjs index.html src/components/Hero.tsx
```

Contoh hasilnya:

```
index.html:12  KUAT   AI-002  "Tanpa instal. Tanpa ribet. Langsung jalan."
    Deretan penggal pendek yang dibuat menghentak. Gabungkan jadi kalimat lengkap ...
index.html:18  KUAT   AI-004  "Sinyal hilang? Tetap jalan."
    Pola tanya-jawab "X? Y." untuk menjelaskan fitur. ...
```

Temuan kuat hampir selalu perlu diperbaiki. Temuan lemah perlu dinilai dulu, karena bisa saja masih wajar. Exit code bernilai 1 kalau ada temuan kuat, jadi pemeriksa ini bisa dipasang di CI. Opsi lainnya adalah `--json`, `--kuat`, dan `--help`.

Pemeriksa ini tidak menangkap semua ciri. Terjemahan mentah dari bahasa Inggris, misalnya, tetap perlu dibaca sendiri. Karena itu, skill-nya tetap dibutuhkan.

## Pembaruan

Gaya tulisan model AI berubah dari waktu ke waktu, jadi aturan di skill ini akan diperbarui mengikuti perkembangannya. Setiap pembaruan dirilis di repositori ini. Nomor versi skill dan versi knowledge-nya tercatat di `versi.json`.

## Donasi dan relawan

Kalau skill ini bermanfaat bagi Anda, Anda bisa berdonasi untuk para copywriter yang melakukan penilaian di Knowledge Hub melalui [Teer](https://teer.id/adi_nugroho170).

Kami juga mencari relawan yang ingin membantu menyusun UX dan copywriting yang nyaman dibaca. Relawan mendapat akses ke Knowledge Hub untuk ikut menilai tulisan dan menyusun aturan. Kirim email ke adi.nugroho@perhalus.com dan ceritakan sedikit pengalaman Anda.

## Untuk pengembang

```bash
node tools/uji-cek.mjs    # menjalankan tes pemeriksa
node tools/gabung.mjs     # membuat ulang dist/ setelah isi skill diubah
```

## Lisensi

MIT. Lihat file `LICENSE`.

Dibuat oleh [Difira Studio](https://difirastudio.com).
