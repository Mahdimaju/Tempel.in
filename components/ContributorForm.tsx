"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { compressImageToDataUrl, playStickerPopSfx } from "@/lib/audio";
import { SAMPLE_PHOTOS, STICKER_CATALOG } from "@/lib/seed";
import { getKeepsakeByInviteToken, submitContributorEntry } from "@/lib/store";
import type { Keepsake } from "@/lib/types";
import { StickerSvg } from "./CraftGraphics";
import { ParallaxSilhouettes } from "./ParallaxSilhouettes";
import { VoiceRecorderControl } from "./VoiceRecorderControl";

export function ContributorForm({ token }: { token: string }) {
  const [keepsake, setKeepsake] = useState<Keepsake | null | undefined>(undefined);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState<string>(SAMPLE_PHOTOS[1].url);
  const [message, setMessage] = useState("");
  const [stickerId, setStickerId] = useState<string>(STICKER_CATALOG[0].id);
  const [audio, setAudio] = useState<{ audioUrl: string; durationSec: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    requiresApproval: boolean;
    slug: string;
    id: string;
  } | null>(null);

  useEffect(() => {
    const found = getKeepsakeByInviteToken(token);
    setKeepsake(found ?? null);
  }, [token]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await compressImageToDataUrl(file);
    e.target.value = "";
    if (res.error || !res.dataUrl) {
      setError(res.error || "Gagal memproses foto.");
      return;
    }
    setError(null);
    setImageUrl(res.dataUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Tulis nama panggilanmu terlebih dahulu.");
      return;
    }
    if (!message.trim()) {
      setError("Tulis pesan singkat untuk sisi belakang polaroid.");
      return;
    }

    const res = submitContributorEntry(token, {
      contributorName: name.trim(),
      imageUrl,
      backMessage: message.trim(),
      stickerAssetId: stickerId,
      audioUrl: audio?.audioUrl,
      audioDurationSec: audio?.durationSec,
    });

    if (!res.ok) {
      setError(res.error || "Gagal menempelkan kenangan.");
      return;
    }

    playStickerPopSfx(true);
    setError(null);
    setSubmitted({
      requiresApproval: Boolean(res.requiresApproval),
      slug: res.keepsakeSlug || "",
      id: res.keepsakeId || "",
    });
  };

  if (keepsake === undefined) {
    return (
      <div className="min-h-screen bg-desk flex items-center justify-center p-6 text-sm text-ink-secondary">
        Membuka kartu pos kolaborasi...
      </div>
    );
  }

  if (keepsake === null) {
    return (
      <div className="relative min-h-screen bg-desk flex items-center justify-center p-6">
        <ParallaxSilhouettes variant="workspace" />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 max-w-md rounded-xl border border-border-subtle bg-surface p-7 shadow-paper text-center"
        >
          <h1 className="font-display text-2xl font-semibold text-ink">
            Tautan kontributor tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Pastikan tautan kolaborasi benar atau coba contoh form kontributor milik Arsip Kelas Web 2026.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/contribute/teman-kelas-2026"
              className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold"
            >
              Buka Contoh Kartu Pos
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

  const disabledInvite =
    !keepsake.allowContribution ||
    !keepsake.invite.isActive ||
    keepsake.invite.usedEntries >= keepsake.invite.maxEntries;

  return (
    <div className="relative min-h-screen bg-desk text-ink flex flex-col">
      <ParallaxSilhouettes variant="workspace" />

      <header className="relative z-10 mx-auto w-full max-w-2xl px-4 pt-6 flex items-center justify-between">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-2 font-display text-lg font-semibold text-ink"
        >
          <span aria-hidden="true" className="w-5 h-3 washi-tape -rotate-6 bg-[#C86446]" />
          <span>Tempel.in</span>
        </Link>
        <span className="font-typewriter text-xs text-ink-secondary">
          {keepsake.invite.usedEntries}/{keepsake.invite.maxEntries} kiriman
        </span>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 mx-auto w-full max-w-xl px-4 py-6 sm:py-10"
      >
        {submitted ? (
          <section className="rounded-xl border border-border-subtle bg-surface shadow-paper p-6 sm:p-8 text-center">
            <div className="mx-auto w-14 h-14 shadow-sticker">
              <StickerSvg assetId="wax-seal" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-4">
              Kenanganmu sudah ditempel
            </h1>
            <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
              {submitted.requiresApproval
                ? "Kirimanmu masuk ke antrean persetujuan pembuat agar tata letak halaman tetap rapi sebelum tampil untuk penerima."
                : "Foto dan pesanmu langsung masuk ke halaman terakhir keepsake."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {submitted.id && (
                <Link
                  href={`/editor/${submitted.id}`}
                  className="min-h-[44px] px-5 inline-flex items-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
                >
                  Cek Antrean di Editor
                </Link>
              )}
              {submitted.slug && (
                <Link
                  href={`/k/${submitted.slug}`}
                  className="min-h-[44px] px-4 inline-flex items-center rounded-lg border border-border-subtle bg-desk text-ink text-sm font-medium hover:bg-surface-muted transition"
                >
                  Lihat Keepsake
                </Link>
              )}
            </div>
          </section>
        ) : (
          <article className="rounded-xl border border-border-subtle bg-surface shadow-paper p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-5">
              <div>
                <p className="font-typewriter text-xs text-ink-secondary">
                  Kartu pos kontributor · Tanpa login
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  {keepsake.title}
                </h1>
                <p className="mt-2 text-sm text-ink-secondary">
                  {keepsake.invite.promptNote}
                </p>
              </div>
              <div className="w-14 h-16 shrink-0 shadow-sticker hidden sm:block">
                <StickerSvg assetId="postage-stamp" />
              </div>
            </div>

            {disabledInvite ? (
              <div role="alert" className="mt-6 rounded-lg border border-rose-ink/40 bg-rose/15 p-4 text-sm text-rose-ink">
                Tautan kontributor ini sedang ditutup atau kuota kontributor sudah penuh.
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
                {/* Step 1: Nickname */}
                <div>
                  <label htmlFor="contrib-name" className="block text-sm font-semibold text-ink">
                    1. Nama panggilanmu
                  </label>
                  <input
                    id="contrib-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Nama panggilanmu"
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3.5 text-sm text-ink placeholder:text-ink-secondary/75 focus:bg-surface"
                  />
                </div>

                {/* Step 2: Photo + instant Polaroid preview */}
                <div className="space-y-3">
                  <span className="block text-sm font-semibold text-ink">
                    2. Pilih 1 foto kenangan
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 mx-auto w-44 bg-[#FCFBF8] p-2.5 pb-6 rounded-[3px] border border-border-subtle shadow-paper -rotate-2">
                      <img
                        src={imageUrl}
                        alt="Pratinjau foto polaroid kontributor"
                        width={220}
                        height={220}
                        className="w-full aspect-square object-cover rounded-[2px]"
                      />
                      <p className="mt-2 font-hand text-base text-ink truncate">
                        {name.trim() ? `Dari ${name.trim()}` : "Pratinjau polaroid"}
                      </p>
                    </div>

                    <div className="sm:col-span-7 space-y-2.5">
                      <label
                        htmlFor="contrib-photo"
                        className="min-h-[44px] w-full px-4 rounded-lg border border-border-subtle bg-desk text-ink text-xs font-semibold flex items-center justify-center hover:bg-surface-muted transition"
                      >
                        Unggah Foto dari Perangkat (maks. 2MB)
                      </label>
                      <input
                        id="contrib-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                      <p className="text-xs text-ink-secondary">
                        Atau pakai contoh kartu ilustrasi:
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {SAMPLE_PHOTOS.map((sample) => (
                          <button
                            key={sample.url}
                            type="button"
                            aria-label={`Pilih gambar ${sample.label}`}
                            aria-pressed={imageUrl === sample.url}
                            onClick={() => setImageUrl(sample.url)}
                            className={`rounded-md p-0.5 border-2 transition ${
                              imageUrl === sample.url
                                ? "border-terracotta-ink"
                                : "border-border-subtle"
                            }`}
                          >
                            <img
                              src={sample.url}
                              alt={sample.label}
                              width={80}
                              height={80}
                              className="w-full aspect-square object-cover rounded-xs"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Back-of-polaroid note */}
                <div>
                  <label htmlFor="contrib-msg" className="block text-sm font-semibold text-ink">
                    3. Tulis pesan di balik foto
                  </label>
                  <textarea
                    id="contrib-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Tulis ucapan atau cerita singkat di balik foto ini..."
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-desk/50 p-3 text-sm text-ink placeholder:text-ink-secondary/75 focus:bg-surface"
                  />
                </div>

                {/* Step 4: Sticker choice */}
                <fieldset>
                  <legend className="text-sm font-semibold text-ink mb-2">
                    4. Pilih 1 stiker pemanis
                  </legend>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {STICKER_CATALOG.map((st) => {
                      const active = stickerId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setStickerId(st.id)}
                          className={`min-h-[64px] p-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 transition ${
                            active
                              ? "border-terracotta-ink bg-desk"
                              : "border-border-subtle bg-surface hover:bg-surface-muted/60"
                          }`}
                        >
                          <div className="w-8 h-8 shadow-sticker">
                            <StickerSvg assetId={st.id} />
                          </div>
                          <span className="text-[10px] font-medium text-ink text-center leading-tight">
                            {st.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 5: Optional Voice Note */}
                <div>
                  <p className="text-sm font-semibold text-ink mb-2">
                    5. Rekam catatan suara (opsional, maks. 30 detik)
                  </p>
                  <VoiceRecorderControl onRecorded={setAudio} />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-ink/40 bg-rose/15 px-3.5 py-2.5 text-sm font-medium text-rose-ink"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-5 rounded-lg bg-terracotta-ink text-surface font-semibold text-base shadow-paper hover:bg-[#964027] active:scale-[0.99] transition"
                >
                  Tempel ke Kanvas
                </button>
              </form>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
