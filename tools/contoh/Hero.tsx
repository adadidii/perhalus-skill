import { Button } from "@/components/ui/button"

export function Hero() {
  const items = ["Laporan harian otomatis", "Stok selalu aman"]
  return (
    <section className="flex flex-col items-center gap-4 px-6 py-24 md:py-32">
      <h1 className="text-4xl font-bold tracking-tight">Kelola toko jadi lebih mudah ✨</h1>
      <p className="text-muted-foreground max-w-xl">
        Catat penjualan. Pantau stok. Tumbuhkan bisnis.
      </p>
      <Button size="lg" aria-label="Daftar gratis sekarang">Daftar Gratis</Button>
      <p>{items.length} fitur untuk Anda — semua dalam satu aplikasi.</p>
    </section>
  )
}
