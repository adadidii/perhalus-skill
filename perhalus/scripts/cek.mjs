#!/usr/bin/env node
// Pemeriksa cepat aksen AI untuk copy berbahasa Indonesia, tanpa AI dan tanpa
// dependensi. Membaca HTML, JSX/TSX, Vue, Svelte, Astro, Markdown, JSON, dan
// teks biasa, lalu menandai pola dari references/ciri-ai.md.
//
// Temuan KUAT hampir selalu perlu diperbaiki. Temuan LEMAH perlu dinilai dulu,
// karena bisa saja wajar (lihat references/bukan-aturan.md). Pemeriksa ini
// hanya menangkap pola yang bisa dikenali dari bentuk teks; ciri lain seperti
// terjemahan mentah (AI-014) tetap perlu dibaca sendiri.
//
// Exit code 1 kalau ada temuan kuat, 0 kalau tidak ada.

import { readFileSync } from "node:fs"
import { extname } from "node:path"

const BANTUAN = `Pemakaian: node cek.mjs [opsi] <file...>
           node cek.mjs -            (baca dari stdin)

Opsi:
  --json      keluaran JSON
  --kuat      tampilkan temuan kuat saja
  --help      tampilkan bantuan ini

Format yang dikenali: .html .htm .vue .svelte .astro .jsx .tsx .js .ts .md .mdx .json .txt
Exit code 1 kalau ada temuan kuat.`

// ---------------------------------------------------------------- aturan

const KATA = /[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*/g
const jumlahKata = (s) => (s.match(KATA) || []).length

// Aturan berbasis regex: dijalankan pada teks satu unit (paragraf, elemen, atau string).
const ATURAN = [
  {
    kode: "AI-011",
    tingkat: "kuat",
    pola: /\bbukan(?:lah)?\s+(?:cuma\s+|hanya\s+|sekadar\s+)?[^.!?\n]{1,60}?,?\s+(?:tetapi|tapi|melainkan)\b/gi,
    pesan: 'Kontras "bukan X, tetapi Y". Tulis langsung apa yang benar, kecuali kalimat ini memang meluruskan salah paham yang nyata.',
  },
  { kode: "AI-011", tingkat: "kuat", pola: /\b(?:lebih dari|bukan) sekadar\b/gi, pesan: '"Lebih dari sekadar" / "bukan sekadar". Sebutkan saja apa yang dilakukan produk itu.' },
  {
    kode: "AI-013",
    tingkat: "kuat",
    pola: /\b(?:diam-diam|tanpa (?:kamu|anda|kita) sadari|tanpa disadari|sebelum terlambat)\b/gi,
    pesan: "Mendramatisasi keadaan pembaca. Tulis keadaannya apa adanya, misalnya \"sering berubah\".",
  },
  { kode: "AI-013", tingkat: "lemah", pola: /\bjangan sampai\b(?!\s+(?:kelewatan|ketinggalan|kehabisan))/gi, pesan: 'Bisa menakut-nakuti (AI-013), tapi "Jangan sampai kelewatan!" adalah klise promo yang wajar (H-003).' },
  { kode: "AI-007", tingkat: "kuat", pola: /(?:^|[.!?]\s+)(?:tenang|santai)\s*[,!]/gi, pesan: 'Menenangkan pembaca ("Tenang, …"). Tulis informasinya saja.' },
  {
    kode: "AI-007",
    tingkat: "lemah",
    pola: /\b(?:tanpa ribet|anti ribet|batalkan kapan saja|(?:gak|nggak|ga|tidak) (?:bakal )?rugi|tanpa biaya tambahan|tanpa setup|(?:biar|supaya) (?:kamu|anda) (?:punya|tetap|lebih|tenang))\b/gi,
    pesan: "Kalimat penenang untuk keberatan yang belum ditanyakan. Kalau ini syarat penting, tulis sebagai informasi di tempatnya.",
  },
  {
    kode: "AI-010",
    tingkat: "kuat",
    pola: /\b(?:lebih murah dari|semurah|seharga|cuma|hanya)\s+(?:se(?:gelas|cangkir|piring|mangkuk|bungkus|porsi))\b/gi,
    pesan: "Trik harga: dibandingkan dengan barang sehari-hari. Tulis harganya apa adanya.",
  },
  { kode: "AI-010", tingkat: "kuat", pola: /Rp\s?[\d.,]+\s*(?:\/|per\s+)hari\b/gi, pesan: "Trik harga: dipecah per hari. Tulis harga sesuai periode tagihannya." },
  { kode: "AI-010", tingkat: "lemah", pola: /\bbalik modal\b/gi, pesan: "Hitungan balik modal sering jadi trik harga. Pakai hanya kalau ada datanya." },
  { kode: "AI-005", tingkat: "kuat", pola: /(?:^|\n)\s*(?:dulu|sebelumnya)\s*:/gi, pesan: 'Pola "Dulu: … Sekarang: …". Ganti dengan penjelasan biasa.' },
  { kode: "AI-005", tingkat: "kuat", pola: /\b(?:cerita nyata|inilah (?:mengapa|kenapa|alasan))\b/gi, pesan: "Judul cerita yang dibuat-buat." },
  { kode: "AI-009", tingkat: "kuat", pola: /[^\s→]+\s*→\s*[^\s→]+\s*→\s*[^\s→]+/g, pesan: "Alur yang disusun terlalu rapi dengan panah. Ceritakan alurnya dalam kalimat." },
  { kode: "AI-009", tingkat: "lemah", pola: /\bdalam hitungan (?:detik|menit)\b|\b\d+\s+\w+\s+sekaligus\b/gi, pesan: "Klaim kecepatan atau jumlah yang terlalu rapi. Pakai hanya kalau ada datanya." },
  {
    kode: "AI-014",
    tingkat: "kuat",
    pola: /\b(?:eksposur|aliran pengunjung|adalah kuncinya|papan (?:peringkat|harian|mingguan|bulanan)|tahta \w+)\b/gi,
    pesan: "Terjemahan mentah dari bahasa Inggris. Tulis dengan kata yang biasa dipakai orang Indonesia.",
  },
  {
    kode: "AI-014",
    tingkat: "lemah",
    pola: /\bperangkat lunak\b/gi,
    pesan: 'Di copy pemasaran, "aplikasi" atau "platform" lebih wajar. Di teks legal atau teknis, "perangkat lunak" boleh dipertahankan.',
  },
  {
    kode: "AI-014",
    tingkat: "kuat",
    pola: /(?:^|[.!?\n]\s*)[A-Za-z]+,\s+(?:supaya|agar|sehingga)\s+(?:kamu|anda)\s+(?:bisa|dapat)\b/gi,
    pesan: 'Pola "Adjective, so you can …". Tambahkan subjek: "Kami terbuka, jadi kamu bisa …".',
  },
  { kode: "AI-018", tingkat: "kuat", pola: /\b(?:meroketkan|menginstankan|mengviralkan|memviralkan)\b/gi, pesan: 'Kata kerja bentukan paksa. Contoh: "meroketkan ranking" → "menaikkan peringkat".' },
  {
    kode: "AI-008",
    tingkat: "lemah",
    pola: /\b(?:nampol|naik level|level up|gaskeun|cuan maksimal|auto (?:laris|cuan|viral))\b/gi,
    pesan: "Gaya santai yang terasa dipaksakan. Cocokkan dengan register halaman.",
  },
  {
    kode: "AI-020",
    tingkat: "lemah",
    pola: /\b(?:perspektif|gambaran yang|pengalaman (?:yang )?(?:mulus|seamless|tanpa hambatan|tak terlupakan)|solusi (?:menyeluruh|holistik|end-to-end)|memberdayakan|potensi penuh)\b/gi,
    pesan: "Diksi abstrak. Tulis apa yang sebenarnya terjadi dengan kata yang konkret.",
  },
  {
    kode: "AI-019",
    tingkat: "lemah",
    pola: /\b(?:per (?:bulan|tahun|hari)|selamanya|gratis),\s*(?:selamanya|tanpa)\b/gi,
    pesan: "Deret keterangan berbeda jenis tanpa kata sambung. Jelaskan hubungannya dalam kalimat.",
  },
  {
    kode: "AI-017",
    tingkat: "lemah",
    pola: /(?:^|[.!?\n]\s*)(?:Bagikan|Ajak|Daftar|Pilih|Kirim|Unggah|Pindai|Scan|Klik|Isi|Simpan|Buat|Atur|Catat|Cek|Undang|Tulis)\b[^,.!?\n]{1,40},\s*(?:terima|dapatkan|nikmati|lihat|raih|dapat|tunggu|langsung)\b/g,
    pesan: 'Dua perintah disambung koma ("Do X, get Y"). Pakai "lalu" atau pisah jadi dua kalimat.',
  },
  {
    kode: "AI-003",
    tingkat: "lemah",
    pola: /(?:^|\n)\s*[A-Za-z]+\s+di\s+[A-Za-z]+,\s*[A-Za-z]+\s+di\s+[A-Za-z]+[.!]?\s*(?=\n|$)|(?:^|\n)\s*Dari\s+[^\n]{2,30}\s+(?:ke|jadi|menjadi)\s+[^\n]{2,30}[.!]?\s*(?=\n|$)/g,
    pesan: "Judul berpasangan yang terdengar seperti slogan. Cek: kalau ditulis jadi kalimat biasa tidak ada yang hilang, biarkan (EC-001).",
  },
  { kode: "AI-016", tingkat: "kuat", pola: /[🚀🔥✨💡✅🎯💪⚡🙌👉🌟⭐💯🎉🤝📈]/gu, pesan: "Emoji generik sebagai hiasan. Hapus dari judul, tombol, dan label." },
]

// Kata santai yang tidak cocok bila satu kalimat memakai "Anda" (AI-015).
const SANTAI = /\b(?:bikin|pakai|pake|gak|nggak|ngga|enggak|aja|banget|top ?up|gimana|kayak|udah|udh|kok|dong|yuk)\b/i

const NOMOR = /^(?:\(?\d+(?:\.\d+)*[.)]?|[a-z][.)])\s+/i

function* kalimat(teks) {
  const re = /[^\n]+?(?:[.!?]+(?=\s|$)|(?=\n)|$)/g
  let m
  while ((m = re.exec(teks))) {
    if (!m[0]) {
      re.lastIndex++
      continue
    }
    let isi = m[0].trim()
    let geser = m[0].indexOf(isi.charAt(0))
    const nomor = isi.match(NOMOR)
    if (nomor) {
      isi = isi.slice(nomor[0].length)
      geser += nomor[0].length
    }
    if (isi && jumlahKata(isi) > 0) yield { isi, indeks: m.index + geser }
  }
}

function periksaUnit(teks) {
  const temuan = []
  for (const aturan of ATURAN) {
    aturan.pola.lastIndex = 0
    let m
    while ((m = aturan.pola.exec(teks))) {
      const lompat = m[0].length - m[0].trimStart().length
      temuan.push({ kode: aturan.kode, tingkat: aturan.tingkat, pesan: aturan.pesan, indeks: m.index + lompat, cuplikan: m[0].trim() })
      if (m[0].length === 0) aturan.pola.lastIndex++
    }
  }

  const daftar = [...kalimat(teks)]

  // AI-001: em dash. Kuat kalau yang disambung adalah ekor pendek di akhir kalimat.
  for (const k of daftar) {
    const posisi = k.isi.indexOf("—")
    if (posisi < 0) continue
    const ekor = k.isi.slice(posisi + 1)
    const punchline = !ekor.includes("—") && jumlahKata(ekor) > 0 && jumlahKata(ekor) <= 8 && /[.!]$/.test(k.isi)
    temuan.push({
      kode: "AI-001",
      tingkat: punchline ? "kuat" : "lemah",
      pesan: punchline ? "Em dash menyambung punchline di ujung kalimat. Pakai titik, koma, atau kata sambung." : "Em dash. Di copy website lebih aman diganti titik, koma, atau kata sambung.",
      indeks: k.indeks + posisi,
      cuplikan: k.isi,
    })
  }

  // AI-004: pertanyaan pendek yang langsung dijawab sendiri dengan jawaban pendek.
  for (let i = 0; i < daftar.length - 1; i++) {
    const tanya = daftar[i].isi
    const jawab = daftar[i + 1].isi
    const sebaris = !teks.slice(daftar[i].indeks, daftar[i + 1].indeks).includes("\n")
    if (sebaris && tanya.endsWith("?") && jumlahKata(tanya) <= 5 && jumlahKata(jawab) <= 6 && /[.!]$/.test(jawab)) {
      temuan.push({
        kode: "AI-004",
        tingkat: "kuat",
        pesan: 'Pola tanya-jawab "X? Y." untuk menjelaskan fitur. Tulis sebagai kalimat penjelasan biasa. Tagline yang berteriak ("Mau ke mana? Semua ada tiketnya!") masih wajar (EC-002).',
        indeks: daftar[i].indeks,
        cuplikan: `${tanya} ${jawab}`,
      })
    }
  }

  // AI-002: tiga kalimat pendek atau lebih berturut-turut, atau dua yang diawali kata yang sama.
  for (let i = 0; i < daftar.length; i++) {
    const pendek = (k) => k && /\.$/.test(k.isi) && jumlahKata(k.isi) <= 4
    let j = i
    while (pendek(daftar[j])) j++
    const kataAwal = (k) => k?.isi.split(/\s+/)[0].toLowerCase()
    const kembar = j - i >= 2 && kataAwal(daftar[i]) === kataAwal(daftar[i + 1])
    if (j - i >= 3 || kembar) {
      temuan.push({
        kode: "AI-002",
        tingkat: "kuat",
        pesan: "Deretan penggal pendek yang dibuat menghentak. Gabungkan jadi kalimat lengkap dengan subjek dan kata sambung. Petunjuk teknis yang tiap penggalnya satu fakta masih wajar (EC-004).",
        indeks: daftar[i].indeks,
        cuplikan: daftar.slice(i, j).map((k) => k.isi).join(" "),
      })
      i = j - 1
    }
  }

  // AI-006: keluhan berderet dengan pola "X, tapi/padahal Y".
  const keluhan = daftar.filter((k) => /,\s*(?:tapi|tetapi|padahal)\s/i.test(k.isi))
  if (keluhan.length >= 3) {
    temuan.push({
      kode: "AI-006",
      tingkat: "kuat",
      pesan: 'Beberapa kalimat berpola sama ("X, tapi Y"). Sebut masalahnya sekali, langsung dan spesifik.',
      indeks: keluhan[0].indeks,
      cuplikan: keluhan.map((k) => k.isi).join(" "),
    })
  }

  // AI-015: "Anda" bercampur kata santai dalam satu kalimat.
  for (const k of daftar) {
    const santai = k.isi.match(SANTAI)
    if (/\bAnda\b/.test(k.isi) && santai) {
      temuan.push({
        kode: "AI-015",
        tingkat: "kuat",
        pesan: `"Anda" bercampur kata santai ("${santai[0]}"). Pilih satu register: "Anda menggunakan/membuat" atau santai dari awal sampai akhir.`,
        indeks: k.indeks,
        cuplikan: k.isi,
      })
    }
  }

  return temuan
}

// ---------------------------------------------------------------- ekstraksi teks

const ENTITAS = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" }
const dekode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITAS[n.toLowerCase()] ?? m)

// Ganti bagian teks dengan spasi tapi pertahankan baris baru, supaya nomor baris tetap.
const kosongkan = (s) => s.replace(/[^\n]/g, " ")
const barisDari = (teks, indeks) => teks.slice(0, indeks).split("\n").length

const INLINE = "a|abbr|b|bdi|bdo|br|cite|code|data|dfn|em|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr"

function unitHtml(sumber) {
  let t = sumber
    .replace(/<!--[\s\S]*?-->/g, kosongkan)
    .replace(/<(script|style|template|svg|pre)\b[\s\S]*?<\/\1>/gi, kosongkan)
    .replace(/^---\n[\s\S]*?\n---/, kosongkan) // frontmatter Astro
  const unit = []
  // Atribut yang terbaca pengunjung.
  const attr = /\b(alt|title|placeholder|aria-label|content)\s*=\s*("([^"]*)"|'([^']*)')/gi
  let m
  while ((m = attr.exec(t))) {
    const isi = m[3] ?? m[4] ?? ""
    if (m[1].toLowerCase() === "content" && !/\s/.test(isi)) continue
    if (jumlahKata(isi) >= 2) unit.push({ baris: barisDari(t, m.index), teks: dekode(isi) })
  }
  t = t.replace(new RegExp(`</?(?:${INLINE})\\b[^>]*>`, "gi"), kosongkan)
  t = t.replace(/\{[^{}\n]*\}/g, kosongkan) // ekspresi Vue/Svelte/JSX sederhana
  t = t.replace(/<[^>]+>/g, (tag) => "\u0001" + kosongkan(tag).slice(1))
  let posisi = 0
  for (const potong of t.split("\u0001")) {
    const isi = potong.trim()
    if (isi && jumlahKata(isi) >= 1 && !/^[\s\d\W]*$/.test(isi)) {
      const awal = posisi + potong.indexOf(isi.charAt(0))
      unit.push({ baris: barisDari(t, awal), teks: dekode(isi.replace(/[ \t]+/g, " ")) })
    }
    posisi += potong.length + 1
  }
  return unit
}

// String literal yang kemungkinan besar teks untuk pengunjung, bukan kode.
function sepertiCopy(s) {
  if (jumlahKata(s) < 2 || !/\s/.test(s.trim())) return false
  if (/^(?:https?:|\/|\.\/|\.\.\/|@|#)/.test(s.trim())) return false
  const token = s.trim().split(/\s+/)
  const kelasCss = token.filter((x) => /^[a-z0-9:_\-/[\].#%!]+$/.test(x) && /[-:[\]]/.test(x))
  if (kelasCss.length >= token.length / 2) return false
  if (/[{};=]|=>|\(\)/.test(s)) return false
  return true
}

function unitKode(sumber, jsx) {
  const unit = []
  const t = sumber.replace(/\/\*[\s\S]*?\*\//g, kosongkan).replace(/(^|[^:"'`])\/\/[^\n]*/g, (m, a) => a + kosongkan(m.slice(a.length)))
  const str = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g
  let m
  while ((m = str.exec(t))) {
    const isi = (m[1] ?? m[2] ?? m[3] ?? "").replace(/\\n/g, "\n").replace(/\\(.)/g, "$1").replace(/\$\{[^}]*\}/g, "…")
    if (sepertiCopy(isi)) unit.push({ baris: barisDari(t, m.index), teks: isi })
  }
  if (jsx) {
    const teksJsx = />([^<>{}]*[A-Za-zÀ-ÿ][^<>{}]*)</g
    while ((m = teksJsx.exec(t))) {
      const isi = m[1].trim()
      if (jumlahKata(isi) >= 1 && !/[;=]|=>/.test(isi)) unit.push({ baris: barisDari(t, m.index + 1 + m[1].indexOf(isi.charAt(0))), teks: dekode(isi.replace(/\s+/g, " ")) })
    }
  }
  return unit
}

function unitMarkdown(sumber) {
  const baris = sumber.split("\n")
  const unit = []
  let kumpul = null
  let kode = false
  const tutup = () => {
    if (kumpul && kumpul.teks.trim()) unit.push(kumpul)
    kumpul = null
  }
  baris.forEach((asli, i) => {
    if (/^\s*(```|~~~)/.test(asli)) {
      kode = !kode
      tutup()
      return
    }
    if (kode) return
    const bersih = asli
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/`[^`]*`/g, (m) => kosongkan(m))
      .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, "$1")
      .replace(/<[^>]+>/g, " ")
    const blok = /^\s*(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s?|\|)/.test(asli)
    if (!asli.trim() || blok) tutup()
    if (!asli.trim()) return
    const isi = bersih.replace(/^\s*(#{1,6}\s+|[-*+]\s+(\[[ x]\]\s+)?|\d+[.)]\s+|>\s?)/, "")
    if (blok) {
      unit.push({ baris: i + 1, teks: isi.replace(/\|/g, "\n") })
      return
    }
    if (!kumpul) kumpul = { baris: i + 1, teks: isi }
    else kumpul.teks += "\n" + isi
  })
  tutup()
  return unit
}

function unitJson(sumber) {
  const unit = []
  const str = /"((?:[^"\\\n]|\\.)*)"\s*(?=[,}\]\n])/g
  let m
  while ((m = str.exec(sumber))) {
    let isi
    try {
      isi = JSON.parse(`"${m[1]}"`)
    } catch {
      continue
    }
    if (jumlahKata(isi) >= 2 && /\s/.test(isi)) unit.push({ baris: barisDari(sumber, m.index), teks: isi })
  }
  return unit
}

function ambilUnit(nama, sumber) {
  const ext = extname(nama).toLowerCase()
  if ([".html", ".htm", ".vue", ".svelte", ".astro"].includes(ext)) {
    const unit = unitHtml(sumber)
    // Skrip di dalam komponen juga bisa memuat copy.
    const skrip = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
    let m
    while ((m = skrip.exec(sumber))) {
      const awal = barisDari(sumber, m.index + m[0].indexOf(m[1])) - 1
      for (const u of unitKode(m[1], false)) unit.push({ ...u, baris: u.baris + awal })
    }
    return unit
  }
  if ([".jsx", ".tsx"].includes(ext)) return unitKode(sumber, true)
  if ([".js", ".mjs", ".cjs", ".ts"].includes(ext)) return unitKode(sumber, false)
  if ([".md", ".mdx", ".markdown"].includes(ext)) return unitMarkdown(sumber)
  if (ext === ".json") return unitJson(sumber)
  return unitMarkdown(sumber)
}

// ---------------------------------------------------------------- utama

export function periksa(nama, sumber) {
  const hasil = []
  const sudah = new Set()
  for (const unit of ambilUnit(nama, sumber)) {
    for (const t of periksaUnit(unit.teks)) {
      const baris = unit.baris + (unit.teks.slice(0, t.indeks).match(/\n/g) || []).length
      const kunci = `${baris}|${t.kode}|${t.cuplikan}`
      if (sudah.has(kunci)) continue
      sudah.add(kunci)
      hasil.push({ file: nama, baris, kode: t.kode, tingkat: t.tingkat, cuplikan: t.cuplikan.length > 140 ? t.cuplikan.slice(0, 137) + "…" : t.cuplikan, pesan: t.pesan })
    }
  }
  return hasil.sort((a, b) => a.baris - b.baris || (a.tingkat === "kuat" ? -1 : 1))
}

async function utama(argumen) {
  if (argumen.includes("--help") || argumen.includes("-h") || argumen.length === 0) {
    console.log(BANTUAN)
    return 0
  }
  const json = argumen.includes("--json")
  const kuatSaja = argumen.includes("--kuat")
  const file = argumen.filter((a) => !a.startsWith("--"))
  let semua = []
  for (const nama of file) {
    let sumber
    try {
      sumber = nama === "-" ? readFileSync(0, "utf8") : readFileSync(nama, "utf8")
    } catch (e) {
      console.error(`Tidak bisa membaca ${nama}: ${e.message}`)
      return 2
    }
    semua = semua.concat(periksa(nama === "-" ? "stdin.txt" : nama, sumber.replace(/\r\n?/g, "\n")))
  }
  if (kuatSaja) semua = semua.filter((t) => t.tingkat === "kuat")
  const kuat = semua.filter((t) => t.tingkat === "kuat").length
  const lemah = semua.length - kuat

  if (json) {
    console.log(JSON.stringify({ kuat, lemah, temuan: semua }, null, 2))
  } else if (!semua.length) {
    console.log("Tidak ada temuan. Tetap baca ulang dengan daftar periksa di SKILL.md, karena tidak semua ciri bisa dikenali otomatis.")
  } else {
    for (const t of semua) {
      console.log(`${t.file}:${t.baris}  ${t.tingkat === "kuat" ? "KUAT " : "lemah"}  ${t.kode}  "${t.cuplikan}"`)
      console.log(`    ${t.pesan}`)
    }
    console.log(`\n${kuat} temuan kuat, ${lemah} temuan lemah. Temuan lemah dinilai dulu dengan references/ciri-ai.md dan references/bukan-aturan.md.`)
  }
  return kuat > 0 ? 1 : 0
}

const langsung = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())
if (langsung) process.exitCode = await utama(process.argv.slice(2))
