// Tes untuk perhalus/scripts/cek.mjs. Jalankan: node tools/uji-cek.mjs
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

import { periksa } from "../perhalus/scripts/cek.mjs"

let lulus = 0
function uji(nama, fn) {
  fn()
  lulus++
  console.log(`ok ${lulus} - ${nama}`)
}
const baca = (f) => readFileSync(new URL(`./contoh/${f}`, import.meta.url), "utf8")
const kodeKuat = (temuan) => [...new Set(temuan.filter((t) => t.tingkat === "kuat").map((t) => t.kode))].sort()
const teks = (isi) => periksa("uji.txt", isi)

uji("halaman slop: semua pola utama tertangkap", () => {
  assert.deepEqual(kodeKuat(periksa("slop.html", baca("slop.html"))), [
    "AI-001", "AI-002", "AI-004", "AI-006", "AI-007", "AI-009", "AI-010", "AI-011", "AI-013", "AI-014", "AI-015", "AI-016", "AI-018",
  ])
})

uji("halaman wajar: tidak ada temuan kuat", () => {
  assert.deepEqual(kodeKuat(periksa("bersih.html", baca("bersih.html"))), [])
})

uji("JSX: teks di dalam tag dan atribut terbaca, nama kelas CSS diabaikan", () => {
  const temuan = periksa("Hero.tsx", baca("Hero.tsx"))
  assert.deepEqual(kodeKuat(temuan), ["AI-002", "AI-016"])
  assert.ok(!temuan.some((t) => /flex|px-6|text-muted/.test(t.cuplikan)))
  assert.equal(temuan.find((t) => t.kode === "AI-002").baris, 9)
})

uji("nomor baris tetap benar setelah tag dan komentar dibuang", () => {
  const temuan = periksa("a.html", "<!-- catatan\npanjang -->\n<p>\n  Satu.\n</p>\n<p>Sinyal hilang? Tetap jalan.</p>")
  assert.equal(temuan.find((t) => t.kode === "AI-004").baris, 6)
})

uji("nomor butir, domain, dan angka tidak dianggap kalimat pendek", () => {
  assert.deepEqual(kodeKuat(teks("5.4. Penyelenggara menetapkan daftar cadangan.\n\nEkstensi domain .my.id, .biz.id, atau .id disediakan.\n\nHarga Rp5.000 sampai Rp10.000.")), [])
})

uji("petunjuk teknis satu fakta per penggal tetap lolos (EC-004)", () => {
  assert.deepEqual(kodeKuat(teks("Lima foto wajib. Dua sisanya opsional.")), [])
  assert.deepEqual(kodeKuat(teks("Ukuran maksimal 5 MB. Format JPG atau PNG.")), [])
})

uji("klise promo lama tidak dianggap kuat (H-003, NR-007)", () => {
  assert.deepEqual(teks("Jangan sampai kelewatan! Promo hanya minggu ini."), [])
  assert.deepEqual(kodeKuat(teks("Jerawat tidak kunjung hilang? Coba serum ini sekarang juga, hasilnya terlihat dalam dua minggu!")), [])
})

uji("pertanyaan FAQ dengan jawaban di baris berikutnya bukan AI-004", () => {
  assert.deepEqual(kodeKuat(periksa("faq.md", "### Apakah bisa offline?\n\nBisa. Transaksi tetap tercatat.")), [])
})

uji("em dash: punchline di ujung kalimat kuat, aposisi di tengah lemah", () => {
  assert.equal(teks("Semua data di satu tempat — rapi dan aman.")[0].tingkat, "kuat")
  assert.equal(teks("Pamerin — nama situs ini — dibuat untuk kreator yang ingin menjual karya digital secara langsung.")[0].tingkat, "lemah")
})

uji('"Anda" dengan kata santai di kalimat lain tidak dianggap campur register', () => {
  assert.deepEqual(kodeKuat(teks("Anda dapat mengisi saldo kapan saja. Yuk, coba sekarang!")), [])
  assert.deepEqual(kodeKuat(teks("Anda bisa pakai saldo kapan saja.")), ["AI-015"])
})

uji("Markdown: blok kode diabaikan", () => {
  assert.deepEqual(teks("Teks biasa yang cukup panjang dan lengkap.\n\n```\nTanpa instal. Tanpa ribet. Langsung jalan.\n```"), [])
})

uji("JSON: nilai string terbaca, kunci diabaikan", () => {
  const temuan = periksa("id.json", JSON.stringify({ hero: { judul: "Sinyal hilang? Tetap jalan." } }, null, 2))
  assert.deepEqual(kodeKuat(temuan), ["AI-004"])
  assert.equal(temuan[0].baris, 3)
})

console.log(`\n${lulus} tes lulus`)
