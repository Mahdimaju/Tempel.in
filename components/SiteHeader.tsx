"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearSession, loadSession } from "@/lib/store";
import type { LocalSession } from "@/lib/types";

interface SiteHeaderProps {
  currentPath?: "/" | "/dashboard" | "/login";
}

export function SiteHeader({ currentPath = "/" }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState<LocalSession | null>(null);

  useEffect(() => {
    setSession(loadSession());
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleSignOut = () => {
    clearSession();
    setSession(null);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-desk/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 h-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-[44px] text-ink no-underline group"
        >
          <span
            aria-hidden="true"
            className="inline-block w-6 h-3.5 washi-tape -rotate-6 bg-[#C86446]"
          />
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Tempel.in
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          {currentPath === "/" ? (
            <>
              <a
                href="#elemen"
                className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted/70 transition"
              >
                Elemen Kertas
              </a>
              <a
                href="#template"
                className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted/70 transition"
              >
                Template
              </a>
              <a
                href="#paket"
                className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted/70 transition"
              >
                Paket
              </a>
            </>
          ) : (
            <Link
              href="/"
              className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted/70 transition"
            >
              Beranda
            </Link>
          )}
          <Link
            href="/dashboard"
            aria-current={currentPath === "/dashboard" ? "page" : undefined}
            className={`min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium transition ${
              currentPath === "/dashboard"
                ? "bg-surface-muted text-ink font-semibold"
                : "text-ink-secondary hover:text-ink hover:bg-surface-muted/70"
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/k/senja-di-sanur"
            className="min-h-[44px] px-3 inline-flex items-center rounded-lg text-sm font-medium text-ink-secondary hover:text-ink hover:bg-surface-muted/70 transition"
          >
            Demo Penerima
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {session ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] px-3.5 rounded-lg border border-border-subtle bg-surface text-sm font-medium text-ink hover:bg-surface-muted active:scale-[0.98] transition"
            >
              Keluar ({session.name})
            </button>
          ) : (
            <Link
              href="/login"
              className="min-h-[44px] px-3.5 inline-flex items-center rounded-lg border border-border-subtle bg-surface text-sm font-medium text-ink hover:bg-surface-muted transition"
            >
              Masuk
            </Link>
          )}
          <Link
            href="/editor/demo-wrapped"
            className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] active:scale-[0.98] transition"
          >
            Buat Keepsake
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          className="md:hidden min-h-[44px] min-w-[44px] px-3 inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface text-sm font-medium text-ink hover:bg-surface-muted active:scale-[0.98] transition"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4" aria-hidden="true">
            {menuOpen ? (
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            ) : (
              <path d="M3 5.5h14M3 10h14M3 14.5h14" strokeLinecap="round" />
            )}
          </svg>
          <span>Menu</span>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-border-subtle bg-surface px-4 py-4 flex flex-col gap-2"
        >
          {currentPath === "/" ? (
            <>
              <a
                href="#elemen"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
              >
                Elemen Kertas
              </a>
              <a
                href="#template"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
              >
                Template
              </a>
              <a
                href="#paket"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
              >
                Paket
              </a>
            </>
          ) : (
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Beranda
            </Link>
          )}
          <Link
            href="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
          >
            Dashboard
          </Link>
          <Link
            href="/k/senja-di-sanur"
            onClick={() => setMenuOpen(false)}
            className="min-h-[44px] px-3 flex items-center rounded-lg text-sm font-medium text-ink hover:bg-surface-muted"
          >
            Demo Penerima
          </Link>
          <div className="pt-2 mt-1 border-t border-border-subtle flex flex-col gap-2">
            {session ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-sm font-medium text-ink text-left"
              >
                Keluar ({session.name})
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center rounded-lg border border-border-subtle bg-desk text-sm font-medium text-ink"
              >
                Masuk
              </Link>
            )}
            <Link
              href="/editor/demo-wrapped"
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] px-4 flex items-center justify-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold"
            >
              Buat Keepsake
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
