"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { playPaperFlipSfx } from "@/lib/audio";
import { incrementKeepsakeView, useKeepsakesList } from "@/lib/store";
import type { EnvelopeContent } from "@/lib/types";
import { CanvasStage, LetterModal } from "./CanvasStage";
import { LockIcon, SoundIcon } from "./CraftGraphics";
import { ParallaxSilhouettes } from "./ParallaxSilhouettes";

const MAX_PIN_ATTEMPTS = 5;

export function ViewerClient({ slug }: { slug: string }) {
  const keepsakes = useKeepsakesList();
  const keepsake =
    keepsakes === null
      ? undefined
      : (keepsakes.find((item) => item.slug === slug) ?? null);
  const [manualUnlocked, setManualUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [pinError, setPinError] = useState<string | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [openEnvelope, setOpenEnvelope] = useState<EnvelopeContent | null>(null);
  const touchStartX = useRef<number | null>(null);
  const countedRef = useRef(false);

  const pinCode = keepsake?.pinCode ?? null;
  const unlocked = !pinCode || manualUnlocked;

  useEffect(() => {
    if (keepsake && !countedRef.current) {
      countedRef.current = true;
      incrementKeepsakeView(slug);
    }
  }, [keepsake, slug]);

  const totalPages = keepsake?.pages.length ?? 0;

  const goPage = useCallback(
    (next: number) => {
      if (totalPages === 0) return;
      const bounded = Math.max(0, Math.min(totalPages - 1, next));
      if (bounded !== pageIdx) {
        playPaperFlipSfx(sfxEnabled);
        setPageIdx(bounded);
      }
    },
    [pageIdx, sfxEnabled, totalPages],
  );

  const verifyPin = useCallback(
    (candidate: string) => {
      if (!pinCode) return;
      if (attempts >= MAX_PIN_ATTEMPTS) {
        setPinError(
          "Terlalu banyak percobaan gagal (maks. 5 kali). Muat ulang halaman untuk mencoba lagi.",
        );
        return;
      }
      if (candidate === pinCode) {
        playPaperFlipSfx(sfxEnabled);
        setManualUnlocked(true);
        setPinError(null);
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        setPinInput("");
        setPinError(
          nextAttempts >= MAX_PIN_ATTEMPTS
            ? "PIN salah 5 kali. Akses dikunci sementara untuk sesi ini."
            : `PIN belum cocok. Sisa percobaan: ${MAX_PIN_ATTEMPTS - nextAttempts}.`,
        );
      }
    },
    [attempts, pinCode, sfxEnabled],
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (!pinCode || attempts >= MAX_PIN_ATTEMPTS) return;
      const targetLen = pinCode.length;
      setPinError(null);
      setPinInput((prev) => {
        if (prev.length >= targetLen) return prev;
        const next = prev + digit;
        if (next.length === targetLen) {
          window.setTimeout(() => verifyPin(next), 120);
        }
        return next;
      });
    },
    [attempts, pinCode, verifyPin],
  );

  const popDigit = useCallback(() => {
    setPinInput((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    if (!keepsake) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!unlocked && keepsake.pinCode) {
        if (/^\d$/.test(e.key)) {
          appendDigit(e.key);
        } else if (e.key === "Backspace") {
          popDigit();
        } else if (e.key === "Enter" && pinInput.length >= 4) {
          verifyPin(pinInput);
        }
        return;
      }
      if (openEnvelope) return;
      if (e.key === "ArrowRight") goPage(pageIdx + 1);
      if (e.key === "ArrowLeft") goPage(pageIdx - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appendDigit, goPage, keepsake, openEnvelope, pageIdx, pinInput, popDigit, unlocked, verifyPin]);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : `/k/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareNote("Tautan disalin ke papan klip.");
    } catch {
      setShareNote(url);
    }
    window.setTimeout(() => setShareNote(null), 3000);
  };

  if (keepsake === undefined) {
    return (
      <div className="min-h-dvh bg-[#1F1B18] text-surface flex items-center justify-center p-6">
        <div className="w-full max-w-[320px] rounded-xl bg-[#EAE2D6] text-ink p-8 text-center shadow-paper">
          <p className="font-typewriter text-sm">Mengembangkan foto...</p>
        </div>
      </div>
    );
  }

  if (keepsake === null) {
    return (
      <div className="relative min-h-dvh bg-desk text-ink flex items-center justify-center p-6">
        <ParallaxSilhouettes variant="workspace" />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 max-w-md rounded-xl border border-border-subtle bg-surface p-7 shadow-paper text-center"
        >
          <h1 className="font-display text-2xl font-semibold text-ink">
            Tautan keepsake tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Periksa kembali alamat tautan atau buka salah satu contoh bawaan di beranda.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/k/senja-di-sanur"
              className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold"
            >
              Buka Demo Senja di Sanur
            </Link>
            <Link
              href="/"
              className="min-h-[44px] px-4 inline-flex items-center rounded-lg border border-border-subtle bg-desk text-ink text-sm font-medium"
            >
              Ke Beranda
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Locked Envelope PIN Gate (docs/design.md 6.3)
  if (!unlocked && keepsake.pinCode) {
    const pinLength = keepsake.pinCode.length;
    const lockedOut = attempts >= MAX_PIN_ATTEMPTS;

    return (
      <div className="relative min-h-dvh bg-desk text-ink flex flex-col items-center justify-center px-4 py-10">
        <ParallaxSilhouettes variant="workspace" />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 w-full max-w-sm flex flex-col items-center"
        >
          {/* Illustrated sealed envelope */}
          <div className="relative w-full rounded-xl bg-[#E8D5B7] border border-[#C6B398] shadow-paper overflow-hidden pt-16 pb-6 px-6 text-center">
            <svg
              viewBox="0 0 320 92"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-0 w-full h-20"
              aria-hidden="true"
            >
              <polygon points="0,0 320,0 160,84" fill="#DEC7A4" stroke="#C0AB8E" strokeWidth="1.5" />
            </svg>
            <div className="relative z-10 mx-auto w-11 h-11 rounded-full bg-terracotta-ink text-surface flex items-center justify-center shadow-paper">
              <LockIcon className="w-5 h-5" />
            </div>
            <p className="mt-3 font-typewriter text-xs text-[#5B5048]">
              Amplop tersegel PIN
            </p>
            <h1 className="font-display text-2xl font-semibold text-ink mt-1">
              {keepsake.title}
            </h1>
            <p className="mt-1.5 text-xs text-[#493F37]">
              Masukkan {pinLength} digit PIN untuk membuka halaman kenangan ini.
            </p>
          </div>

          {/* Stamp-style PIN slots */}
          <div
            className="mt-6 flex items-center justify-center gap-2.5"
            aria-label={`PIN dimasukkan ${pinInput.length} dari ${pinLength} angka`}
          >
            {Array.from({ length: pinLength }).map((_, i) => {
              const filled = i < pinInput.length;
              return (
                <div
                  key={i}
                  className={`w-12 h-14 rounded-lg border-2 border-dashed flex items-center justify-center font-typewriter text-2xl font-bold transition ${
                    filled
                      ? "border-terracotta-ink bg-surface text-ink"
                      : "border-border-strong bg-surface/65 text-ink-secondary"
                  }`}
                >
                  {filled ? "•" : ""}
                </div>
              );
            })}
          </div>

          {pinError && (
            <p
              role="alert"
              className="mt-3 text-center text-sm font-medium text-rose-ink"
            >
              {pinError}
            </p>
          )}

          {/* Thumb-friendly numpad */}
          <div
            className="mt-5 grid grid-cols-3 gap-2.5 w-full max-w-[276px]"
            role="group"
            aria-label="Papan angka PIN"
          >
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                disabled={lockedOut}
                onClick={() => appendDigit(digit)}
                className="min-h-[54px] rounded-xl border border-border-subtle bg-surface text-ink font-typewriter text-xl font-bold shadow-sm hover:bg-surface-muted active:scale-95 transition disabled:opacity-45"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              disabled={lockedOut || pinInput.length === 0}
              onClick={popDigit}
              className="min-h-[54px] rounded-xl border border-border-subtle bg-desk text-ink text-xs font-semibold hover:bg-surface-muted active:scale-95 transition disabled:opacity-45"
            >
              Hapus
            </button>
            <button
              type="button"
              disabled={lockedOut}
              onClick={() => appendDigit("0")}
              className="min-h-[54px] rounded-xl border border-border-subtle bg-surface text-ink font-typewriter text-xl font-bold shadow-sm hover:bg-surface-muted active:scale-95 transition disabled:opacity-45"
            >
              0
            </button>
            <button
              type="button"
              disabled={lockedOut || pinInput.length < pinLength}
              onClick={() => verifyPin(pinInput)}
              className="min-h-[54px] rounded-xl bg-terracotta-ink text-surface text-xs font-semibold hover:bg-[#964027] active:scale-95 transition disabled:opacity-45"
            >
              Buka
            </button>
          </div>

          {keepsake.slug === "untuk-nadia-25" && (
            <p className="mt-5 font-typewriter text-xs text-ink-secondary">
              Petunjuk demo bawaan: gunakan PIN 2512
            </p>
          )}

          <Link
            href="/"
            className="mt-4 min-h-[44px] px-4 inline-flex items-center text-xs font-medium text-ink-secondary hover:text-ink underline underline-offset-4"
          >
            Kembali ke Tempel.in
          </Link>
        </main>
      </div>
    );
  }

  const currentPage = keepsake.pages[pageIdx] ?? keepsake.pages[0];

  return (
    <div className="min-h-dvh bg-[#1F1B18] text-surface flex flex-col">
      {/* Minimal Recipient Header */}
      <header className="mx-auto w-full max-w-xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-lg font-semibold text-surface truncate">
            {keepsake.title}
          </h1>
          <p className="font-typewriter text-xs text-[#D5C9B9]">
            Halaman {pageIdx + 1} dari {keepsake.pages.length} · Ketuk foto, kaset, atau amplop
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSfxEnabled((prev) => !prev)}
            aria-pressed={sfxEnabled}
            aria-label={sfxEnabled ? "Matikan efek suara kertas" : "Nyalakan efek suara kertas"}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-[#3E3731] bg-[#2B2521] text-surface hover:bg-[#3A332D] flex items-center justify-center transition"
          >
            <SoundIcon muted={!sfxEnabled} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-3.5 rounded-lg border border-[#3E3731] bg-[#2B2521] text-surface text-xs font-semibold hover:bg-[#3A332D] transition"
          >
            Bagikan
          </button>
        </div>
      </header>

      {shareNote && (
        <div role="status" className="mx-auto max-w-xl px-4 pb-2">
          <p className="rounded-lg bg-[#2B2521] border border-[#4D443C] px-3 py-1.5 text-xs text-[#F4EFE6]">
            {shareNote}
          </p>
        </div>
      )}

      {/* Main Mobile-First Stage */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col items-center justify-center px-4 py-2"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          touchStartX.current = null;
          if (delta < -50) goPage(pageIdx + 1);
          if (delta > 50) goPage(pageIdx - 1);
        }}
      >
        <div key={currentPage.id} className="page-turn-enter relative w-full max-w-[390px]">
          <CanvasStage
            backgroundId={currentPage.backgroundId}
            aspectRatio={keepsake.aspectRatio}
            elements={currentPage.elements}
            mode="viewer"
            sfxEnabled={sfxEnabled}
            priorityFirstImage
            onOpenLetter={(env) => setOpenEnvelope(env)}
          />

          {!keepsake.hideWatermark && (
            <Link
              href="/"
              className="absolute bottom-2.5 right-2.5 z-30 rounded px-2 py-1 bg-[#1F1B18]/75 text-[11px] font-typewriter text-[#F4EFE6] hover:bg-[#1F1B18] transition"
            >
              Dibuat di Tempel.in
            </Link>
          )}
        </div>

        {/* Page Navigation Controls */}
        {keepsake.pages.length > 1 && (
          <nav
            aria-label="Navigasi halaman keepsake"
            className="mt-4 flex items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => goPage(pageIdx - 1)}
              disabled={pageIdx === 0}
              className="min-h-[44px] px-4 rounded-lg border border-[#3E3731] bg-[#2B2521] text-surface text-xs font-medium hover:bg-[#3A332D] disabled:opacity-35 transition"
            >
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              {keepsake.pages.map((pg, idx) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => goPage(idx)}
                  aria-label={`Buka halaman ${idx + 1}`}
                  aria-current={idx === pageIdx ? "page" : undefined}
                  className={`min-w-[36px] min-h-[36px] flex items-center justify-center`}
                >
                  <span
                    className={`block rounded-full transition-all ${
                      idx === pageIdx
                        ? "w-6 h-2 bg-ochre"
                        : "w-2 h-2 bg-[#6E6259]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goPage(pageIdx + 1)}
              disabled={pageIdx === keepsake.pages.length - 1}
              className="min-h-[44px] px-4 rounded-lg border border-[#3E3731] bg-[#2B2521] text-surface text-xs font-medium hover:bg-[#3A332D] disabled:opacity-35 transition"
            >
              Berikutnya
            </button>
          </nav>
        )}
      </main>

      {/* Subtle viral growth footer CTA (PRD 2.1) */}
      <footer className="py-4 px-4 text-center">
        <Link
          href="/"
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-lg text-xs sm:text-sm text-[#E5D9C8] hover:text-surface underline underline-offset-4 transition"
        >
          Buat kenanganmu sendiri di Tempel.in
        </Link>
      </footer>

      <LetterModal envelope={openEnvelope} onClose={() => setOpenEnvelope(null)} />
    </div>
  );
}
