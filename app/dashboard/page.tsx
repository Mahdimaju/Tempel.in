"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LockIcon } from "@/components/CraftGraphics";
import { ParallaxSilhouettes } from "@/components/ParallaxSilhouettes";
import { SiteHeader } from "@/components/SiteHeader";
import { PAPER_PRESETS, TEMPLATE_META } from "@/lib/seed";
import {
  createKeepsake,
  deleteKeepsakeById,
  duplicateKeepsakeById,
  loadKeepsakes,
  loadSession,
  resetSeedKeepsakes,
} from "@/lib/store";
import { FREE_LIMITS, type Keepsake, type LocalSession, type TemplateKey } from "@/lib/types";

type StatusFilter = "all" | "published" | "draft";

export default function DashboardPage() {
  const router = useRouter();
  const [keepsakes, setKeepsakes] = useState<Keepsake[] | null>(null);
  const [session, setSession] = useState<LocalSession | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [banner, setBanner] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey>("wrapped");
  const [newTitle, setNewTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const createInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setKeepsakes(loadKeepsakes());
    setSession(loadSession());
  }, []);

  useEffect(() => {
    if (!createOpen) return;
    createInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCreateOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [createOpen]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const result = createKeepsake(selectedTemplate, newTitle);
    if (result.error || !result.keepsake) {
      setBanner({ kind: "error", text: result.error || "Gagal membuat keepsake baru." });
      setCreateOpen(false);
      return;
    }
    setCreateOpen(false);
    setNewTitle("");
    router.push(`/editor/${result.keepsake.id}`);
  };

  const handleDuplicate = (id: string) => {
    const result = duplicateKeepsakeById(id);
    if (result.error) {
      setBanner({ kind: "error", text: result.error });
      return;
    }
    setKeepsakes(loadKeepsakes());
    setBanner({ kind: "info", text: "Salinan keepsake berhasil dibuat." });
  };

  const handleDelete = (id: string) => {
    const next = deleteKeepsakeById(id);
    setKeepsakes(next);
    setConfirmDeleteId(null);
    setBanner({ kind: "info", text: "Keepsake dihapus dari meja kerjamu." });
  };

  const handleRestoreSeeds = () => {
    const restored = resetSeedKeepsakes();
    setKeepsakes(restored);
    setBanner({ kind: "info", text: "Tiga contoh keepsake bawaan berhasil dipulihkan." });
  };

  const filtered = (keepsakes ?? []).filter((item) => {
    const matchesStatus =
      filter === "all"
        ? true
        : filter === "published"
          ? item.isPublished
          : !item.isPublished;
    const matchesQuery =
      !query.trim() ||
      item.title.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.slug.toLowerCase().includes(query.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const activeCount = keepsakes?.length ?? 0;
  const atFreeCap = activeCount >= FREE_LIMITS.maxKeepsakes;

  return (
    <div className="relative min-h-screen flex flex-col">
      <ParallaxSilhouettes variant="workspace" />
      <SiteHeader currentPath="/dashboard" />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border-subtle">
          <div>
            <p className="font-typewriter text-xs text-ink-secondary">
              {session ? `Masuk sebagai ${session.name} (${session.plan})` : "Mode meja kerja lokal (Paket Gratis)"}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
              Meja Keepsake Milikmu
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Kuota aktif: {activeCount} dari {FREE_LIMITS.maxKeepsakes} keepsake (Gratis). Pilih proyek untuk diedit, bagikan tautan kontributor, atau buka mode penerima.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setBanner(null);
                setCreateOpen(true);
              }}
              disabled={atFreeCap}
              className="min-h-[44px] px-5 rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] active:scale-[0.98] transition disabled:opacity-55"
            >
              Buat Keepsake Baru
            </button>
          </div>
        </div>

        {atFreeCap && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-ochre bg-[#FBF2E1] px-4 py-3 text-sm text-ink flex flex-wrap items-center justify-between gap-3"
          >
            <span>
              Kuota Gratis sudah terisi penuh ({activeCount}/{FREE_LIMITS.maxKeepsakes} proyek). Hapus salah satu contoh atau edit proyek yang ada untuk mencoba kanvas baru.
            </span>
          </div>
        )}

        {banner && (
          <div
            role={banner.kind === "error" ? "alert" : "status"}
            className={`mt-5 rounded-lg border px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
              banner.kind === "error"
                ? "border-rose-ink/40 bg-rose/15 text-rose-ink"
                : "border-sage-ink/35 bg-sage/15 text-sage-ink"
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="min-h-[36px] px-2.5 rounded-md border border-current/25 text-xs"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Filter and search controls */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Saring status keepsake">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "published", label: "Dipublikasikan" },
                { id: "draft", label: "Draf" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] px-3.5 rounded-lg text-sm font-medium border transition ${
                  filter === tab.id
                    ? "bg-ink text-surface border-ink"
                    : "bg-surface text-ink border-border-subtle hover:bg-surface-muted"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-72">
            <label htmlFor="search-keepsake" className="sr-only">
              Cari keepsake berdasarkan judul atau tautan
            </label>
            <input
              id="search-keepsake"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul atau slug..."
              className="w-full min-h-[44px] rounded-lg border border-border-subtle bg-surface px-3.5 text-sm text-ink placeholder:text-ink-secondary/80"
            />
          </div>
        </div>

        {/* Loading state */}
        {keepsakes === null && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-live="polite">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-xl border border-border-subtle bg-surface p-5 space-y-3"
              >
                <div className="h-32 rounded-lg bg-surface-muted" />
                <div className="h-5 w-2/3 rounded bg-surface-muted" />
                <div className="h-4 w-full rounded bg-surface-muted" />
                <p className="text-xs text-ink-secondary">Menyiapkan daftar keepsake...</p>
              </div>
            ))}
          </div>
        )}

        {/* Empty state: no keepsakes at all */}
        {keepsakes !== null && keepsakes.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed border-border-strong bg-surface p-8 sm:p-12 text-center max-w-xl mx-auto">
            <h2 className="font-display text-xl font-semibold text-ink">
              Meja kerjamu masih kosong
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Belum ada keepsake tersimpan di browser ini. Mulai dari satu template atau pulihkan contoh bawaan untuk menjelajahi fitur editor.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="min-h-[44px] px-5 rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
              >
                Buat Keepsake Pertama
              </button>
              <button
                type="button"
                onClick={handleRestoreSeeds}
                className="min-h-[44px] px-4 rounded-lg border border-border-subtle bg-desk text-ink text-sm font-medium hover:bg-surface-muted transition"
              >
                Pulihkan Contoh Bawaan
              </button>
            </div>
          </div>
        )}

        {/* Empty state: search/filter yielded 0 */}
        {keepsakes !== null && keepsakes.length > 0 && filtered.length === 0 && (
          <div className="mt-10 rounded-xl border border-border-subtle bg-surface p-8 text-center max-w-lg mx-auto">
            <h2 className="font-display text-lg font-semibold text-ink">
              Tidak ada keepsake yang cocok
            </h2>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Coba kata kunci lain atau tampilkan semua status keepsake.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="mt-4 min-h-[44px] px-4 rounded-lg border border-border-subtle bg-desk text-sm font-medium text-ink hover:bg-surface-muted transition"
            >
              Reset Pencarian
            </button>
          </div>
        )}

        {/* Keepsake list */}
        {keepsakes !== null && filtered.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const firstPaper =
                PAPER_PRESETS.find((p) => p.id === item.pages[0]?.backgroundId) ?? PAPER_PRESETS[0];
              const pendingCount = item.pages.reduce(
                (acc, page) => acc + page.elements.filter((el) => !el.isApproved).length,
                0,
              );
              const totalElements = item.pages.reduce(
                (acc, page) => acc + page.elements.length,
                0,
              );

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-border-subtle bg-surface shadow-paper p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div
                      className={`paper-${item.pages[0]?.backgroundId ?? "kraft-paper"} rounded-lg border border-border-subtle p-4 flex flex-col justify-between min-h-[124px]`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                            item.isPublished
                              ? "bg-sage-ink text-surface"
                              : "bg-surface text-ink border border-border-subtle"
                          }`}
                        >
                          {item.isPublished ? "Dipublikasikan" : "Draf"}
                        </span>

                        {item.pinCode && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-ink text-surface font-typewriter text-xs">
                            <LockIcon className="w-3.5 h-3.5" />
                            PIN {item.pinCode}
                          </span>
                        )}
                      </div>

                      <div className="mt-6 flex items-end justify-between gap-2">
                        <span className="rounded bg-surface/92 px-2 py-0.5 text-xs font-typewriter text-ink">
                          {firstPaper.name} · {item.pages.length} hal
                        </span>
                        <span className="rounded bg-surface/92 px-2 py-0.5 text-xs font-typewriter text-ink">
                          {totalElements} tempelan
                        </span>
                      </div>
                    </div>

                    <h2 className="font-display text-xl font-semibold text-ink mt-4">
                      {item.title}
                    </h2>
                    <p className="mt-1 font-typewriter text-xs text-ink-secondary truncate">
                      /k/{item.slug} · {item.viewCount} kunjungan lokal
                    </p>
                    <p className="mt-2 text-sm text-ink-secondary line-clamp-2">
                      {item.description}
                    </p>

                    {pendingCount > 0 && (
                      <p className="mt-3 rounded-md bg-[#FBF2E1] border border-ochre px-3 py-1.5 text-xs font-medium text-ink">
                        {pendingCount} kiriman kontributor menunggu persetujuan di editor.
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-border-subtle flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/editor/${item.id}`}
                        className="min-h-[44px] flex-1 px-3.5 inline-flex items-center justify-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
                      >
                        Edit Kanvas
                      </Link>
                      <Link
                        href={`/k/${item.slug}`}
                        className="min-h-[44px] px-3.5 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-desk text-ink text-sm font-medium hover:bg-surface-muted transition"
                      >
                        Lihat
                      </Link>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Link
                        href={`/contribute/${item.invite.token}`}
                        className="min-h-[40px] px-2 inline-flex items-center text-[#9E462C] font-medium hover:underline"
                      >
                        Tautan Kontributor
                      </Link>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(item.id)}
                          disabled={atFreeCap}
                          className="min-h-[40px] px-2.5 rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:opacity-45 transition"
                        >
                          Duplikat
                        </button>

                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="min-h-[40px] px-2.5 rounded-md bg-rose-ink text-surface font-semibold"
                          >
                            Ya, Hapus
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="min-h-[40px] px-2.5 rounded-md text-rose-ink hover:bg-rose/15 transition"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Keepsake Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/70 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-border-subtle bg-surface shadow-lifted p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="create-modal-title" className="font-display text-2xl font-semibold text-ink">
                  Buat Keepsake Baru
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Pilih template awal atau mulai dari halaman linen kosong.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="min-h-[44px] min-w-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-sm font-medium text-ink"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label htmlFor="new-keepsake-title" className="block text-sm font-medium text-ink">
                  Judul keepsake
                </label>
                <input
                  ref={createInputRef}
                  id="new-keepsake-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Misalnya: Ulang Tahun Raka ke-21"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3.5 text-sm text-ink placeholder:text-ink-secondary/75"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-ink mb-2">
                  Pilih titik mulai
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    ...TEMPLATE_META.map((t) => ({
                      key: t.key,
                      title: t.title,
                      desc: t.subtitle,
                    })),
                    {
                      key: "blank" as TemplateKey,
                      title: "Kanvas Kosong",
                      desc: "Halaman linen bersih siap ditempel dari awal.",
                    },
                  ].map((option) => {
                    const active = selectedTemplate === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTemplate(option.key)}
                        className={`p-3.5 rounded-lg border text-left transition ${
                          active
                            ? "border-terracotta-ink bg-desk shadow-sm"
                            : "border-border-subtle bg-surface hover:bg-surface-muted/60"
                        }`}
                      >
                        <p className="font-display text-base font-semibold text-ink">
                          {option.title}
                        </p>
                        <p className="mt-1 text-xs text-ink-secondary">{option.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="min-h-[44px] px-4 rounded-lg border border-border-subtle bg-desk text-sm font-medium text-ink"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
                >
                  Buka di Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
