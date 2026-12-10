"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { playPaperFlipSfx } from "@/lib/audio";
import { getSeedKeepsakes, PAPER_PRESETS, TEMPLATE_META } from "@/lib/seed";
import type { BackgroundId, EnvelopeContent } from "@/lib/types";
import { CanvasStage, LetterModal } from "./CanvasStage";
import { SoundIcon, StickerSvg } from "./CraftGraphics";

const INITIAL_DEMO = getSeedKeepsakes()[0];

const TIER_ROWS = [
  {
    feature: "Jumlah keepsake aktif",
    free: "Maks. 3 proyek",
    pro: "Tak terbatas",
  },
  {
    feature: "Halaman per keepsake",
    free: "Maks. 3 halaman",
    pro: "Maks. 20 halaman",
  },
  {
    feature: "Catatan suara per proyek",
    free: "Maks. 2 audio (30 detik)",
    pro: "Tak terbatas (60 detik)",
  },
  {
    feature: "Paket stiker dan tekstur kertas",
    free: "Paket Dasar (Basic Craft)",
    pro: "Semua paket tema",
  },
  {
    feature: "Watermark di halaman publik",
    free: "Tampil halus di sudut bawah",
    pro: "Dapat disembunyikan",
  },
  {
    feature: "Proteksi PIN (4 sampai 6 digit)",
    free: "Tersedia",
    pro: "Tersedia",
  },
  {
    feature: "Kolaborasi kontributor tanpa login",
    free: "Maks. 15 kontributor/proyek",
    pro: "Maks. 100 kontributor/proyek",
  },
];

export function LandingInteractive() {
  const [pageIdx, setPageIdx] = useState(0);
  const [paperOverride, setPaperOverride] = useState<BackgroundId | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [openEnvelope, setOpenEnvelope] = useState<EnvelopeContent | null>(null);
  const heroStageWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (!heroStageWrapRef.current) return;
        const offset = Math.min(36, Math.round(window.scrollY * 0.06));
        heroStageWrapRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentPage = INITIAL_DEMO.pages[pageIdx] ?? INITIAL_DEMO.pages[0];
  const activeBackground = paperOverride ?? currentPage.backgroundId;

  const switchPage = (nextIdx: number) => {
    playPaperFlipSfx(sfxEnabled);
    setPageIdx(nextIdx);
    setPaperOverride(null);
  };

  return (
    <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
      {/* Hero: asymmetric craft desk intro + live interactive 9:16 keepsake */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 lg:pt-6">
            <h1 className="font-display text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.12] tracking-tight text-ink">
              Susun kenangan seperti menempel kertas, bagikan lewat satu tautan.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-[1.0625rem] leading-relaxed text-ink-secondary">
              Tempel.in adalah meja kerja scrapbook dan junk journal digital. Penerima tautan bisa membalik polaroid untuk membaca catatan di belakangnya, memutar kaset suara, dan membuka surat bersegel langsung dari layar ponsel.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/editor/demo-wrapped"
                className="min-h-[48px] px-6 inline-flex items-center justify-center rounded-lg bg-terracotta-ink text-surface font-semibold text-sm sm:text-base shadow-paper hover:bg-[#964027] active:scale-[0.98] transition"
              >
                Buka Editor Kanvas
              </Link>
              <Link
                href="/k/senja-di-sanur"
                className="min-h-[48px] px-5 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink font-medium text-sm sm:text-base hover:bg-surface-muted active:scale-[0.98] transition"
              >
                Lihat Mode Penerima
              </Link>
              <Link
                href="/contribute/teman-kelas-2026"
                className="min-h-[48px] px-4 inline-flex items-center justify-center rounded-lg text-sm font-medium text-[#9E462C] underline underline-offset-4 hover:text-ink transition"
              >
                Coba Form Kontributor
              </Link>
            </div>

            {/* Interactive paper-surface tester linked directly to the live hero canvas */}
            <div className="mt-10 rounded-xl border border-border-subtle bg-surface/92 p-4 sm:p-5 max-w-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-typewriter text-xs text-ink-secondary">
                  Ganti alas kertas pada demo di samping
                </p>
                <button
                  type="button"
                  onClick={() => setSfxEnabled((prev) => !prev)}
                  aria-pressed={sfxEnabled}
                  className="min-h-[36px] px-2.5 inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-desk text-xs font-medium text-ink hover:bg-surface-muted transition"
                >
                  <SoundIcon muted={!sfxEnabled} className="w-3.5 h-3.5" />
                  <span>{sfxEnabled ? "Suara kertas aktif" : "Suara kertas mati"}</span>
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PAPER_PRESETS.map((paper) => {
                  const active = activeBackground === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => {
                        playPaperFlipSfx(sfxEnabled);
                        setPaperOverride(paper.id);
                      }}
                      aria-pressed={active}
                      className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition flex items-center gap-2 ${
                        active
                          ? "border-terracotta-ink bg-desk font-semibold text-ink"
                          : "border-border-subtle bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-sm border border-[#B9AB96] shrink-0"
                        style={{ backgroundColor: paper.swatch }}
                      />
                      <span className="text-xs leading-tight">{paper.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: live tactile 9:16 craft stage */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              ref={heroStageWrapRef}
              className="w-full max-w-[340px] sm:max-w-[360px] will-change-transform"
            >
              <div className="mb-2.5 flex items-center justify-between text-xs text-ink-secondary">
                <span className="font-typewriter">
                  Ketuk foto, kaset, atau amplop
                </span>
                <span className="font-typewriter">
                  Hal. {pageIdx + 1}/{INITIAL_DEMO.pages.length}
                </span>
              </div>

              <CanvasStage
                backgroundId={activeBackground}
                aspectRatio="9:16"
                elements={currentPage.elements}
                mode="viewer"
                sfxEnabled={sfxEnabled}
                priorityFirstImage
                onOpenLetter={(env) => setOpenEnvelope(env)}
              />

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Halaman contoh keepsake">
                  {INITIAL_DEMO.pages.map((pg, idx) => (
                    <button
                      key={pg.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === pageIdx}
                      onClick={() => switchPage(idx)}
                      className={`min-h-[44px] px-3.5 rounded-lg text-xs font-medium border transition ${
                        idx === pageIdx
                          ? "bg-ink text-surface border-ink"
                          : "bg-surface text-ink border-border-subtle hover:bg-surface-muted"
                      }`}
                    >
                      Halaman {idx + 1}
                    </button>
                  ))}
                </div>
                <Link
                  href="/editor/demo-wrapped"
                  className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-xs font-semibold text-[#9E462C] hover:bg-surface-muted transition"
                >
                  Ubah di Editor
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Tactile Craft Anatomy (asymmetric 2-col: sticky narrative + varied specimen strips) */}
      <section
        id="elemen"
        className="border-y border-border-subtle bg-surface/85 py-16 md:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink leading-snug">
              Dibuat agar terasa seperti memegang lembaran kertas sungguhan
            </h2>
            <p className="mt-4 text-ink-secondary leading-relaxed">
              Setiap elemen di kanvas Tempel.in menyimpan koordinat dan ukurannya dalam persentase terhadap bidang potret 9:16 atau 4:5. Tata letak yang kamu susun di laptop tetap jatuh di titik yang sama ketika penerima membukanya di ponsel.
            </p>
            <div className="mt-6 flex items-center gap-4 pt-5 border-t border-border-subtle">
              <div className="w-12 h-12 shrink-0 shadow-sticker">
                <StickerSvg assetId="wax-seal" />
              </div>
              <p className="text-sm text-ink-secondary">
                Efek suara gesekan kertas dan klik kaset dapat dinyalakan atau dimatikan kapan saja, tanpa mengganggu pembaca yang memilih mode senyap.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Specimen 1: Polaroid Flip (wide horizontal card) */}
            <article className="rounded-xl border border-border-subtle bg-desk p-5 sm:p-6 shadow-paper -rotate-[0.6deg]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-typewriter text-xs text-ink-secondary">01 / Foto bolak-balik</p>
                  <h3 className="font-display text-xl font-semibold text-ink mt-1">
                    Polaroid bolak-balik
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary max-w-md">
                    Sisi depan membingkai foto dan keterangan singkat. Saat diketuk, bingkai berputar 180 derajat menampilkan catatan tulisan tangan, tanggal, dan nama kontributor.
                  </p>
                </div>
                <div className="shrink-0 w-24 bg-[#FCFBF8] p-2 pb-5 rounded-[3px] border border-border-subtle shadow-paper rotate-3 self-end sm:self-center">
                  <img
                    src="/demo/morning-coffee.svg"
                    alt="Contoh bingkai polaroid kopi pagi"
                    width={96}
                    height={96}
                    loading="lazy"
                    className="w-full aspect-square object-cover rounded-[2px]"
                  />
                </div>
              </div>
            </article>

            {/* Specimen 2 & 3: asymmetric 7/5 row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <article className="md:col-span-7 rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
                <p className="font-typewriter text-xs text-ink-secondary">02 / Catatan suara</p>
                <h3 className="font-display text-xl font-semibold text-ink mt-1">
                  Catatan suara berbentuk kaset dan piringan
                </h3>
                <p className="mt-2 text-sm text-ink-secondary">
                  Rekam ucapan langsung dari mikrofon browser (maks. 30 detik di paket Gratis) lalu tempelkan sebagai kaset retro atau piringan mini. Roda kaset berputar hanya saat audio diputar.
                </p>
              </article>

              <article className="md:col-span-5 rounded-xl border border-border-subtle bg-[#EFE3CE] p-5 sm:p-6 rotate-[0.8deg]">
                <p className="font-typewriter text-xs text-[#5B5048]">03 / Amplop surat</p>
                <h3 className="font-display text-xl font-semibold text-ink mt-1">
                  Amplop surat tersegel
                </h3>
                <p className="mt-2 text-sm text-[#493F37]">
                  Surat panjang tersimpan rapi di dalam amplop lipat sehingga halaman kanvas tetap lega, lalu terbuka ke layar baca saat diketuk.
                </p>
              </article>
            </div>

            {/* Specimen 4: Full-width ruled paper strip for Text + Tape + PIN */}
            <article className="paper-lined-cream rounded-xl border border-border-subtle p-5 sm:p-6 pl-8 sm:pl-14">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-typewriter text-xs text-ink-secondary">
                    04 / Teks, stiker, dan kunci PIN
                  </p>
                  <h3 className="font-display text-xl font-semibold text-ink mt-1">
                    Sobekan kertas, selotip washi, dan amplop PIN
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary max-w-lg">
                    Padukan sobekan kertas bergaris, sticky note, label mesin tik, serta selotip washi yang sedikit tembus pandang. Untuk hadiah pribadi, aktifkan kunci PIN 4 sampai 6 digit sebelum tautan dibagikan.
                  </p>
                </div>
                <Link
                  href="/k/untuk-nadia-25"
                  className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-surface text-sm font-medium text-ink hover:bg-surface-muted shrink-0 transition"
                >
                  Coba Layar PIN (2512)
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: 3 PRD Templates (staggered craft cards) + Contributor Postcard strip */}
      <section id="template" className="mx-auto max-w-6xl px-4 sm:px-6 py-16 md:py-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Tiga titik mulai untuk kado, rekap, atau buku kelas
          </h2>
          <p className="mt-3 text-ink-secondary">
            Buka contoh jadinya terlebih dahulu, atau langsung ubah tata letaknya di editor kanvas.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {TEMPLATE_META.map((tpl, idx) => {
            const demoId =
              tpl.key === "birthday"
                ? "demo-birthday"
                : tpl.key === "wrapped"
                  ? "demo-wrapped"
                  : "demo-community";
            const staggerClass =
              idx === 1 ? "md:mt-6" : idx === 2 ? "md:mt-3" : "";

            return (
              <article
                key={tpl.key}
                className={`rounded-xl border border-border-subtle bg-surface p-5 shadow-paper flex flex-col ${staggerClass}`}
              >
                <div className="relative mb-4 rounded-lg overflow-hidden border border-border-subtle bg-desk aspect-[4/3]">
                  <img
                    src={tpl.previewImage}
                    alt={`Pratinjau template ${tpl.title}`}
                    width={480}
                    height={360}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {tpl.key === "birthday" && (
                    <span className="absolute top-3 right-3 rounded-md bg-ink text-surface px-2.5 py-1 font-typewriter text-xs">
                      PIN: 2512
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-semibold text-ink">
                  {tpl.title}
                </h3>
                <p className="mt-2 text-sm text-ink-secondary flex-1">
                  {tpl.subtitle}
                </p>

                <div className="mt-5 pt-4 border-t border-border-subtle flex flex-wrap gap-2">
                  <Link
                    href={`/editor/${demoId}`}
                    className="min-h-[44px] flex-1 px-3.5 inline-flex items-center justify-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
                  >
                    Buka di Editor
                  </Link>
                  <Link
                    href={`/k/${tpl.sampleSlug}`}
                    className="min-h-[44px] px-3.5 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-desk text-ink text-sm font-medium hover:bg-surface-muted transition"
                  >
                    Lihat Demo
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Contributor flow callout styled like a mailed postcard */}
        <div className="mt-12 rounded-xl border border-border-subtle bg-[#FDFBF7] shadow-paper p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <p className="font-typewriter text-xs text-ink-secondary">
              Kolaborasi tanpa wajib login
            </p>
            <h3 className="font-display text-2xl font-semibold text-ink mt-1.5">
              Kumpulkan tempelan dari satu kelas lewat satu tautan kartu pos
            </h3>
            <p className="mt-2.5 text-ink-secondary max-w-2xl">
              Aktifkan tautan kontributor di editor, lalu kirim ke grup WhatsApp. Temanmu cukup menulis nama, memilih satu foto kenangan, menulis pesan di balik polaroid, dan opsional merekam suara 30 detik. Kiriman masuk ke antrean persetujuan agar tata letak tetap rapi.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5 lg:items-end">
            <Link
              href="/contribute/teman-kelas-2026"
              className="min-h-[48px] w-full sm:w-auto lg:w-full px-5 inline-flex items-center justify-center rounded-lg bg-ink text-surface font-semibold text-sm hover:bg-[#3F3730] transition"
            >
              Coba Kirim sebagai Kontributor
            </Link>
            <Link
              href="/editor/demo-community"
              className="min-h-[44px] w-full sm:w-auto lg:w-full px-4 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-desk text-ink font-medium text-sm hover:bg-surface-muted transition"
            >
              Lihat Antrean Persetujuan di Editor
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Honest 2-tier comparison table directly from PRD 7.2 */}
      <section
        id="paket"
        className="border-t border-border-subtle bg-surface/90 py-16 md:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Batasan paket Gratis dan rencana Pro
              </h2>
              <p className="mt-2 text-ink-secondary max-w-xl">
                Semua fitur inti editor, proteksi PIN, dan kolaborasi bisa langsung dipakai di paket Gratis. Paket Pro disiapkan untuk tahap berikutnya (P1).
              </p>
            </div>
            <Link
              href="/dashboard"
              className="min-h-[44px] px-5 inline-flex items-center justify-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] shrink-0 transition"
            >
              Buka Dashboard Gratis
            </Link>
          </div>

          <div className="mt-8 overflow-x-auto rounded-xl border border-border-subtle bg-surface">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-border-subtle bg-desk">
                  <th scope="col" className="py-3.5 px-5 font-display text-base font-semibold text-ink">
                    Fitur
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-display text-base font-semibold text-ink">
                    Gratis (Tersedia sekarang)
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-display text-base font-semibold text-ink">
                    Pro (Segera hadir, Fase P1)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {TIER_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-desk/55 transition-colors">
                    <th scope="row" className="py-3.5 px-5 font-medium text-ink">
                      {row.feature}
                    </th>
                    <td className="py-3.5 px-5 text-ink-secondary">{row.free}</td>
                    <td className="py-3.5 px-5 text-ink-secondary">{row.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <LetterModal envelope={openEnvelope} onClose={() => setOpenEnvelope(null)} />
    </main>
  );
}
