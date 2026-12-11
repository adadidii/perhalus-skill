// Membuat versi satu file dari skill, untuk agen atau builder yang tidak mendukung
// folder skill (cukup ditempel ke instruksi proyek atau prompt).
//   dist/perhalus-ringkas.md  aturan inti + panduan per bagian website
//   dist/perhalus-lengkap.md  semua isi skill dalam satu file
// Jalankan: node tools/gabung.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const akar = new URL("../", import.meta.url)
const baca = (p) => readFileSync(new URL(p, akar), "utf8").replace(/\r\n?/g, "\n")

const skill = baca("perhalus/SKILL.md")
const versi = JSON.parse(baca("versi.json"))
const isi = skill.replace(/^---\n[\s\S]*?\n---\n+/, "")

// Bagian "File rujukan" dan langkah cek otomatis hanya berlaku untuk versi folder.
const tanpaRujukan = isi
  .replace(/\n## File rujukan\n[\s\S]*?(?=\n## )/, "\n")
  .replace(/\n4\. \*\*Periksa otomatis\*\*[^\n]*\n/, "\n")
  .replace(/\n5\. \*\*Baca ulang\*\*/, "\n4. **Baca ulang**")
  .replace(/\n- \[ \] `scripts\/cek\.mjs`[^\n]*/, "")

const turunkan = (md) => md.replace(/^(#{1,5}) /gm, "#$1 ")
const kepala = (judul) =>
  `<!-- Perhalus ${versi.versi} (${versi.tanggal}), knowledge ${versi.knowledge}. Dibuat oleh tools/gabung.mjs; ubah sumbernya di folder perhalus/. -->\n\n`

const ringkas =
  kepala() +
  tanpaRujukan.replace(/`references\/([a-z-]+)\.md`/g, "bagian rujukan") +
  "\n" +
  turunkan(baca("perhalus/references/bagian-website.md"))

const lengkap =
  kepala() +
  tanpaRujukan.replace(/`references\/([a-z-]+)\.md`/g, "bagian rujukan di bawah") +
  ["ciri-ai", "bagian-website", "bukan-aturan", "ciri-manusia", "menilai"].map((f) => "\n" + turunkan(baca(`perhalus/references/${f}.md`))).join("")

mkdirSync(new URL("dist/", akar), { recursive: true })
writeFileSync(new URL("dist/perhalus-ringkas.md", akar), ringkas)
writeFileSync(new URL("dist/perhalus-lengkap.md", akar), lengkap)
console.log(`dist/perhalus-ringkas.md  ${ringkas.length} karakter`)
console.log(`dist/perhalus-lengkap.md  ${lengkap.length} karakter`)
