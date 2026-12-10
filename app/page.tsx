import Link from "next/link";
import { LandingInteractive } from "@/components/LandingInteractive";
import { ParallaxSilhouettes } from "@/components/ParallaxSilhouettes";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <ParallaxSilhouettes variant="landing" />
      <SiteHeader currentPath="/" />
      <LandingInteractive />
      <footer className="relative z-10 border-t border-border-subtle bg-desk py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-semibold text-ink">Tempel.in</p>
            <p className="mt-1 text-sm text-ink-secondary max-w-md">
              Kanvas keepsake, scrapbook, dan junk journal interaktif. Penyimpanan pada versi pratinjau ini berjalan lokal di browsermu.
            </p>
          </div>
          <nav aria-label="Tautan halaman" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/dashboard" className="min-h-[44px] inline-flex items-center text-ink hover:text-[#9E462C] transition">
              Dashboard
            </Link>
            <Link href="/editor/demo-wrapped" className="min-h-[44px] inline-flex items-center text-ink hover:text-[#9E462C] transition">
              Editor Kanvas
            </Link>
            <Link href="/k/senja-di-sanur" className="min-h-[44px] inline-flex items-center text-ink hover:text-[#9E462C] transition">
              Demo Penerima
            </Link>
            <Link href="/contribute/teman-kelas-2026" className="min-h-[44px] inline-flex items-center text-ink hover:text-[#9E462C] transition">
              Form Kontributor
            </Link>
            <Link href="/login" className="min-h-[44px] inline-flex items-center text-ink hover:text-[#9E462C] transition">
              Masuk
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
