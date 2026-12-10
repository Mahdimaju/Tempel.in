"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  compressImageToDataUrl,
  playPaperFlipSfx,
  playStickerPopSfx,
} from "@/lib/audio";
import {
  clampElementBounds,
  countVoiceNotes,
  slugifyTitle,
  validatePinFormat,
} from "@/lib/keepsake-utils";
import {
  PAPER_PRESETS,
  SAMPLE_PHOTOS,
  STICKER_CATALOG,
  WASHI_CATALOG,
} from "@/lib/seed";
import { getKeepsakeById, upsertKeepsake } from "@/lib/store";
import {
  FREE_LIMITS,
  type BackgroundId,
  type CanvasElement,
  type EnvelopeContent,
  type Keepsake,
  type PhotoFlipContent,
  type TextNoteContent,
  type VoiceNoteContent,
  type WashiTapeContent,
} from "@/lib/types";
import { CanvasStage } from "./CanvasStage";
import {
  getWashiStyle,
  RedoIcon,
  SoundIcon,
  StickerSvg,
  UndoIcon,
} from "./CraftGraphics";
import { ParallaxSilhouettes } from "./ParallaxSilhouettes";
import { VoiceRecorderControl } from "./VoiceRecorderControl";

type ToolTab = "kertas" | "foto" | "stiker" | "teks" | "suara" | "amplop";

const TOOL_TABS: Array<{ id: ToolTab; label: string }> = [
  { id: "kertas", label: "Kertas" },
  { id: "foto", label: "Foto" },
  { id: "stiker", label: "Stiker & Tape" },
  { id: "teks", label: "Teks" },
  { id: "suara", label: "Suara" },
  { id: "amplop", label: "Amplop" },
];

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function EditorWorkspace({ keepsakeId }: { keepsakeId: string }) {
  const [keepsake, setKeepsake] = useState<Keepsake | null | undefined>(undefined);
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ToolTab>("kertas");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [saveLabel, setSaveLabel] = useState("Tersimpan otomatis");
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  const [past, setPast] = useState<Keepsake[]>([]);
  const [future, setFuture] = useState<Keepsake[]>([]);

  const [collabOpen, setCollabOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Add-tool local states
  const [photoCaption, setPhotoCaption] = useState("Momen sore ini");
  const [photoBack, setPhotoBack] = useState("Catatan singkat di balik polaroid.");
  const [noteText, setNoteText] = useState("Catatan kecil untuk disimpan.");
  const [noteFont, setNoteFont] = useState<TextNoteContent["fontFamily"]>("Caveat");
  const [notePaper, setNotePaper] = useState<TextNoteContent["paperStyle"]>("torn-lined-paper");
  const [voiceLabel, setVoiceLabel] = useState("Pesan suara singkat");
  const [voiceStyle, setVoiceStyle] = useState<VoiceNoteContent["visualStyle"]>("cassette-retro");
  const [recordedAudio, setRecordedAudio] = useState<{ audioUrl: string; durationSec: number } | null>(null);
  const [envTitle, setEnvTitle] = useState("Buka saat rindu");
  const [envBody, setEnvBody] = useState("Tulis surat panjangmu di sini agar nyaman dibaca penerima.");
  const [envColor, setEnvColor] = useState("#E8D5B7");

  // Publish form states
  const [pubSlug, setPubSlug] = useState("");
  const [pubPinEnabled, setPubPinEnabled] = useState(false);
  const [pubPin, setPubPin] = useState("");
  const [pubError, setPubError] = useState<string | null>(null);

  const liveSnapshotRef = useRef<Keepsake | null>(null);

  useEffect(() => {
    const found = getKeepsakeById(keepsakeId);
    setKeepsake(found ?? null);
    if (found) {
      setPubSlug(found.slug);
      setPubPinEnabled(Boolean(found.pinCode));
      setPubPin(found.pinCode ?? "");
    }
  }, [keepsakeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCollabOpen(false);
        setPublishOpen(false);
        setEditModalOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const persist = (next: Keepsake) => {
    setSaveLabel("Menyimpan...");
    const res = upsertKeepsake(next);
    if (!res.ok) {
      setSaveLabel("Gagal menyimpan");
      setNotice({ kind: "error", text: res.error || "Gagal menyimpan perubahan." });
    } else {
      setSaveLabel("Tersimpan otomatis");
    }
  };

  const commitChange = (next: Keepsake) => {
    if (keepsake) {
      setPast((prev) => [...prev.slice(-39), keepsake]);
      setFuture([]);
    }
    setKeepsake(next);
    persist(next);
  };

  const handleUndo = () => {
    if (!keepsake || past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [keepsake, ...prev.slice(0, 39)]);
    setKeepsake(previous);
    persist(previous);
  };

  const handleRedo = () => {
    if (!keepsake || future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev.slice(-39), keepsake]);
    setKeepsake(next);
    persist(next);
  };

  if (keepsake === undefined) {
    return (
      <div className="min-h-screen bg-desk flex items-center justify-center p-6">
        <div className="rounded-xl border border-border-subtle bg-surface px-6 py-5 shadow-paper text-sm text-ink-secondary">
          Menyiapkan meja kerja editor...
        </div>
      </div>
    );
  }

  if (keepsake === null) {
    return (
      <div className="min-h-screen bg-desk flex items-center justify-center p-6">
        <main id="main-content" tabIndex={-1} className="max-w-md rounded-xl border border-border-subtle bg-surface p-7 shadow-paper text-center">
          <h1 className="font-display text-2xl font-semibold text-ink">
            Keepsake tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Proyek dengan ID ini mungkin sudah dihapus atau belum dibuat di browser ini.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 min-h-[44px] px-5 inline-flex items-center justify-center rounded-lg bg-terracotta-ink text-surface text-sm font-semibold"
          >
            Kembali ke Dashboard
          </Link>
        </main>
      </div>
    );
  }

  const currentPage = keepsake.pages[pageIdx] ?? keepsake.pages[0];
  const selectedEl = currentPage.elements.find((el) => el.id === selectedId) ?? null;
  const pendingEntries = keepsake.pages.flatMap((pg) =>
    pg.elements
      .filter((el) => !el.isApproved)
      .map((el) => ({ pageId: pg.id, pageOrder: pg.order, element: el })),
  );

  const updateCurrentPage = (
    updater: (page: Keepsake["pages"][number]) => Keepsake["pages"][number],
    commit = true,
  ) => {
    const next: Keepsake = {
      ...keepsake,
      pages: keepsake.pages.map((pg, idx) => (idx === pageIdx ? updater(pg) : pg)),
    };
    if (commit) {
      if (liveSnapshotRef.current) {
        setPast((prev) => [...prev.slice(-39), liveSnapshotRef.current!]);
        setFuture([]);
        liveSnapshotRef.current = null;
      } else {
        setPast((prev) => [...prev.slice(-39), keepsake]);
        setFuture([]);
      }
      setKeepsake(next);
      persist(next);
    } else {
      if (!liveSnapshotRef.current) {
        liveSnapshotRef.current = keepsake;
      }
      setKeepsake(next);
    }
  };

  const addElementToPage = (element: CanvasElement) => {
    const maxZ = currentPage.elements.reduce((m, el) => Math.max(m, el.zIndex), 1);
    const stamped = clampElementBounds({ ...element, zIndex: maxZ + 1 });
    playStickerPopSfx(sfxEnabled);
    updateCurrentPage((pg) => ({
      ...pg,
      elements: [...pg.elements, stamped],
    }));
    setSelectedId(stamped.id);
    setMobileDrawerOpen(false);
  };

  const handleUpdateElement = (nextEl: CanvasElement, commit = true) => {
    updateCurrentPage(
      (pg) => ({
        ...pg,
        elements: pg.elements.map((el) => (el.id === nextEl.id ? nextEl : el)),
      }),
      commit,
    );
  };

  const handleDeleteElement = (id: string) => {
    updateCurrentPage((pg) => ({
      ...pg,
      elements: pg.elements.filter((el) => el.id !== id),
    }));
    if (selectedId === id) setSelectedId(null);
  };

  const handleDuplicateSelected = () => {
    if (!selectedEl) return;
    if (
      selectedEl.type === "VOICE_NOTE" &&
      countVoiceNotes(keepsake) >= FREE_LIMITS.maxVoiceNotes
    ) {
      setNotice({
        kind: "error",
        text: `Batas Gratis adalah maksimal ${FREE_LIMITS.maxVoiceNotes} catatan suara per keepsake.`,
      });
      return;
    }
    const copy: CanvasElement = clampElementBounds({
      ...JSON.parse(JSON.stringify(selectedEl)),
      id: uid("el"),
      x: selectedEl.x + 4,
      y: selectedEl.y + 4,
      zIndex: selectedEl.zIndex + 1,
    });
    addElementToPage(copy);
  };

  const handleLayerStep = (delta: number) => {
    if (!selectedEl) return;
    handleUpdateElement({
      ...selectedEl,
      zIndex: Math.max(1, selectedEl.zIndex + delta),
    });
  };

  const handlePaperChange = (bg: BackgroundId) => {
    playPaperFlipSfx(sfxEnabled);
    updateCurrentPage((pg) => ({ ...pg, backgroundId: bg }));
  };

  const handleAddPage = () => {
    if (keepsake.pages.length >= FREE_LIMITS.maxPages) {
      setNotice({
        kind: "error",
        text: `Paket Gratis mendukung maksimal ${FREE_LIMITS.maxPages} halaman per keepsake.`,
      });
      return;
    }
    const nextPages = [
      ...keepsake.pages,
      {
        id: uid("pg"),
        order: keepsake.pages.length,
        backgroundId: "lined-cream" as BackgroundId,
        elements: [],
      },
    ];
    commitChange({ ...keepsake, pages: nextPages });
    setPageIdx(nextPages.length - 1);
    setSelectedId(null);
  };

  const handleDeleteCurrentPage = () => {
    if (keepsake.pages.length <= 1) return;
    const nextPages = keepsake.pages
      .filter((_, idx) => idx !== pageIdx)
      .map((pg, idx) => ({ ...pg, order: idx }));
    commitChange({ ...keepsake, pages: nextPages });
    setPageIdx(Math.max(0, pageIdx - 1));
    setSelectedId(null);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await compressImageToDataUrl(file);
    e.target.value = "";
    if (res.error || !res.dataUrl) {
      setNotice({ kind: "error", text: res.error || "Gagal memproses foto." });
      return;
    }
    addElementToPage({
      id: uid("photo"),
      type: "PHOTO_FLIP",
      x: 18,
      y: 16,
      width: 56,
      height: 40,
      rotation: -2,
      zIndex: 5,
      isApproved: true,
      content: {
        imageUrl: res.dataUrl,
        frameStyle: "polaroid-white",
        captionFront: photoCaption.trim() || "Kenangan baru",
        backMessage: photoBack.trim() || "Catatan di balik foto.",
        backDate: new Date().toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      },
    });
  };

  const handleAddVoiceNote = (useDemo: boolean) => {
    if (countVoiceNotes(keepsake) >= FREE_LIMITS.maxVoiceNotes) {
      setNotice({
        kind: "error",
        text: `Batas Gratis adalah maksimal ${FREE_LIMITS.maxVoiceNotes} catatan suara per keepsake.`,
      });
      return;
    }
    if (!useDemo && !recordedAudio) {
      setNotice({ kind: "error", text: "Rekam audio terlebih dahulu atau pilih contoh suara." });
      return;
    }
    addElementToPage({
      id: uid("voice"),
      type: "VOICE_NOTE",
      x: 16,
      y: 58,
      width: 54,
      height: 18,
      rotation: 2,
      zIndex: 6,
      isApproved: true,
      content: {
        audioUrl: useDemo ? "" : recordedAudio!.audioUrl,
        demoPreset: useDemo ? "sanur" : undefined,
        durationSec: useDemo ? 18 : recordedAudio!.durationSec,
        label: voiceLabel.trim() || "Catatan suara",
        visualStyle: voiceStyle,
      },
    });
    if (!useDemo) setRecordedAudio(null);
  };

  const handleApproveEntry = (pageId: string, elementId: string, approve: boolean) => {
    const nextPages = keepsake.pages.map((pg) => {
      if (pg.id !== pageId) return pg;
      return {
        ...pg,
        elements: approve
          ? pg.elements.map((el) => (el.id === elementId ? { ...el, isApproved: true } : el))
          : pg.elements.filter((el) => el.id !== elementId),
      };
    });
    commitChange({ ...keepsake, pages: nextPages });
    setNotice({
      kind: "info",
      text: approve
        ? "Kiriman kontributor disetujui dan kini tampil untuk penerima."
        : "Kiriman kontributor dihapus dari antrean.",
    });
  };

  const handleSavePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSlug = slugifyTitle(pubSlug || keepsake.title);
    if (pubPinEnabled && !validatePinFormat(pubPin.trim())) {
      setPubError("PIN harus terdiri dari 4 hingga 6 angka (misalnya 2512).");
      return;
    }
    setPubError(null);
    commitChange({
      ...keepsake,
      slug: nextSlug,
      isPublished: true,
      pinCode: pubPinEnabled ? pubPin.trim() : null,
    });
    setPubSlug(nextSlug);
    setPublishOpen(false);
    setNotice({
      kind: "info",
      text: `Keepsake dipublikasikan di /k/${nextSlug}${pubPinEnabled ? " dengan kunci PIN." : "."}`,
    });
  };

  const copyRelativeLink = async (path: string, label: string) => {
    const full = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(full);
      setNotice({ kind: "info", text: `${label} disalin: ${full}` });
    } catch {
      setNotice({ kind: "info", text: `${label}: ${full}` });
    }
  };

  const renderToolPanel = () => (
    <div className="flex flex-col h-full">
      <div
        role="tablist"
        aria-label="Kategori aset kanvas"
        className="grid grid-cols-3 gap-1.5 p-3 border-b border-border-subtle bg-desk/55"
      >
        {TOOL_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition ${
              activeTab === tab.id
                ? "bg-ink text-surface"
                : "bg-surface text-ink-secondary border border-border-subtle hover:text-ink hover:bg-surface-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === "kertas" && (
          <>
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Tekstur Kertas</h2>
              <div className="mt-2.5 grid grid-cols-1 gap-2">
                {PAPER_PRESETS.map((paper) => {
                  const active = currentPage.backgroundId === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handlePaperChange(paper.id)}
                      className={`min-h-[48px] p-2.5 rounded-lg border text-left flex items-center gap-3 transition ${
                        active
                          ? "border-terracotta-ink bg-desk"
                          : "border-border-subtle bg-surface hover:bg-surface-muted/60"
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-md border border-[#B9AB96] shrink-0"
                        style={{ backgroundColor: paper.swatch }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-ink">{paper.name}</p>
                        <p className="text-xs text-ink-secondary">{paper.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-border-subtle">
              <p className="text-xs font-semibold text-ink mb-2">Rasio kanvas virtual</p>
              <div className="grid grid-cols-2 gap-2">
                {(["9:16", "4:5"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    aria-pressed={keepsake.aspectRatio === ratio}
                    onClick={() => commitChange({ ...keepsake, aspectRatio: ratio })}
                    className={`min-h-[44px] rounded-lg border text-xs font-semibold transition ${
                      keepsake.aspectRatio === ratio
                        ? "bg-ink text-surface border-ink"
                        : "bg-surface text-ink border-border-subtle hover:bg-surface-muted"
                    }`}
                  >
                    {ratio} ({ratio === "9:16" ? "Potret HP" : "Buku"})
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "foto" && (
          <div className="space-y-3.5">
            <h2 className="font-display text-base font-semibold text-ink">Tambah Polaroid</h2>
            <div>
              <label htmlFor="ed-photo-cap" className="block text-xs font-medium text-ink">
                Keterangan depan
              </label>
              <input
                id="ed-photo-cap"
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ed-photo-back" className="block text-xs font-medium text-ink">
                Pesan di balik foto
              </label>
              <textarea
                id="ed-photo-back"
                rows={3}
                value={photoBack}
                onChange={(e) => setPhotoBack(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="ed-photo-upload"
                className="min-h-[44px] w-full px-3 rounded-lg bg-terracotta-ink text-surface text-xs font-semibold flex items-center justify-center hover:bg-[#964027] transition"
              >
                Unggah Foto (JPG / PNG / WebP, maks. 2MB)
              </label>
              <input
                id="ed-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUploadPhoto}
                className="sr-only"
              />
            </div>
            <div className="pt-2 border-t border-border-subtle">
              <p className="text-xs font-medium text-ink-secondary mb-2">
                Atau tempel ilustrasi kartu pos:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SAMPLE_PHOTOS.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() =>
                      addElementToPage({
                        id: uid("photo"),
                        type: "PHOTO_FLIP",
                        x: 18,
                        y: 16,
                        width: 56,
                        height: 40,
                        rotation: -2,
                        zIndex: 5,
                        isApproved: true,
                        content: {
                          imageUrl: item.url,
                          frameStyle: "polaroid-white",
                          captionFront: photoCaption.trim() || item.defaultCaption,
                          backMessage: photoBack.trim() || "Catatan di balik foto.",
                          backDate: "10 Des 2026",
                        },
                      })
                    }
                    className="rounded-lg border border-border-subtle bg-surface p-1.5 text-left hover:bg-surface-muted transition"
                  >
                    <img
                      src={item.url}
                      alt={item.label}
                      width={120}
                      height={120}
                      className="w-full aspect-square object-cover rounded"
                    />
                    <span className="mt-1 block text-[11px] font-medium text-ink truncate">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "stiker" && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Stiker Kertas</h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {STICKER_CATALOG.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      addElementToPage({
                        id: uid("sticker"),
                        type: "STICKER",
                        x: 38,
                        y: 34,
                        width: 22,
                        height: 16,
                        rotation: 6,
                        zIndex: 8,
                        isApproved: true,
                        content: { assetId: st.id, label: st.label },
                      })
                    }
                    className="min-h-[76px] rounded-lg border border-border-subtle bg-desk/50 p-2 flex flex-col items-center justify-center gap-1 hover:bg-surface-muted transition"
                  >
                    <div className="w-10 h-10 shadow-sticker">
                      <StickerSvg assetId={st.id} />
                    </div>
                    <span className="text-[11px] font-medium text-ink">{st.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-border-subtle">
              <h3 className="font-display text-base font-semibold text-ink">Selotip Washi</h3>
              <div className="mt-2 space-y-2">
                {WASHI_CATALOG.map((tape) => (
                  <button
                    key={tape.id}
                    type="button"
                    onClick={() =>
                      addElementToPage({
                        id: uid("tape"),
                        type: "WASHI_TAPE",
                        x: 28,
                        y: 12,
                        width: 36,
                        height: 5.5,
                        rotation: -5,
                        zIndex: 9,
                        isApproved: true,
                        content: {
                          tapeStyle: tape.id as WashiTapeContent["tapeStyle"],
                          label: tape.label,
                        },
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg border border-border-subtle bg-surface flex items-center justify-between gap-3 hover:bg-surface-muted transition"
                  >
                    <span className="text-xs font-medium text-ink">{tape.label}</span>
                    <span
                      className="w-20 h-4 washi-tape shrink-0"
                      style={getWashiStyle(tape.id)}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "teks" && (
          <div className="space-y-3.5">
            <h2 className="font-display text-base font-semibold text-ink">Catatan Teks</h2>
            <div>
              <label htmlFor="ed-note-text" className="block text-xs font-medium text-ink">
                Isi tulisan
              </label>
              <textarea
                id="ed-note-text"
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ed-note-style" className="block text-xs font-medium text-ink">
                Bentuk kertas
              </label>
              <select
                id="ed-note-style"
                value={notePaper}
                onChange={(e) => setNotePaper(e.target.value as TextNoteContent["paperStyle"])}
                className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink"
              >
                <option value="torn-lined-paper">Sobekan Kertas Bergaris</option>
                <option value="sticky-note">Sticky Note Hangat</option>
                <option value="typewriter-strip">Label Mesin Tik (Dymo)</option>
              </select>
            </div>
            <div>
              <label htmlFor="ed-note-font" className="block text-xs font-medium text-ink">
                Gaya tulisan
              </label>
              <select
                id="ed-note-font"
                value={noteFont}
                onChange={(e) => setNoteFont(e.target.value as TextNoteContent["fontFamily"])}
                className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink"
              >
                <option value="Caveat">Caveat (Tulisan tangan santai)</option>
                <option value="Reenie Beanie">Reenie Beanie (Gaya surat)</option>
                <option value="Courier Prime">Courier Prime (Mesin tik)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() =>
                addElementToPage({
                  id: uid("note"),
                  type: "TEXT_NOTE",
                  x: 16,
                  y: 40,
                  width: 66,
                  height: notePaper === "typewriter-strip" ? 11 : 18,
                  rotation: -1.5,
                  zIndex: 6,
                  isApproved: true,
                  content: {
                    text: noteText.trim() || "Catatan baru",
                    fontFamily: noteFont,
                    paperStyle: notePaper,
                    tint: "#F6E7C1",
                  },
                })
              }
              className="w-full min-h-[44px] rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
            >
              Tempel Catatan Teks
            </button>
          </div>
        )}

        {activeTab === "suara" && (
          <div className="space-y-3.5">
            <h2 className="font-display text-base font-semibold text-ink">Catatan Suara</h2>
            <p className="text-xs text-ink-secondary">
              Terpakai: {countVoiceNotes(keepsake)} dari {FREE_LIMITS.maxVoiceNotes} audio (Gratis).
            </p>
            <div>
              <label htmlFor="ed-voice-label" className="block text-xs font-medium text-ink">
                Label kaset / piringan
              </label>
              <input
                id="ed-voice-label"
                type="text"
                value={voiceLabel}
                onChange={(e) => setVoiceLabel(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "cassette-retro", label: "Kaset Retro" },
                  { id: "vinyl-mini", label: "Piringan Mini" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={voiceStyle === opt.id}
                  onClick={() => setVoiceStyle(opt.id)}
                  className={`min-h-[40px] rounded-lg border text-xs font-medium transition ${
                    voiceStyle === opt.id
                      ? "bg-ink text-surface border-ink"
                      : "bg-surface text-ink border-border-subtle"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <VoiceRecorderControl onRecorded={setRecordedAudio} />

            <button
              type="button"
              onClick={() => handleAddVoiceNote(false)}
              disabled={!recordedAudio}
              className="w-full min-h-[44px] rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] disabled:opacity-45 transition"
            >
              Tempel Rekaman Suara
            </button>
            <button
              type="button"
              onClick={() => handleAddVoiceNote(true)}
              className="w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk text-ink text-xs font-medium hover:bg-surface-muted transition"
            >
              Tempel Contoh Suara Akustik (Tanpa Mikrofon)
            </button>
          </div>
        )}

        {activeTab === "amplop" && (
          <div className="space-y-3.5">
            <h2 className="font-display text-base font-semibold text-ink">Amplop Surat</h2>
            <div>
              <label htmlFor="ed-env-title" className="block text-xs font-medium text-ink">
                Judul di depan amplop
              </label>
              <input
                id="ed-env-title"
                type="text"
                value={envTitle}
                onChange={(e) => setEnvTitle(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ed-env-body" className="block text-xs font-medium text-ink">
                Isi surat di dalamnya
              </label>
              <textarea
                id="ed-env-body"
                rows={4}
                value={envBody}
                onChange={(e) => setEnvBody(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <span className="block text-xs font-medium text-ink mb-1.5">Warna amplop</span>
              <div className="flex items-center gap-2">
                {["#E8D5B7", "#EFE3CE", "#E2D9CE", "#DFCFC3"].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Pilih warna amplop ${hex}`}
                    aria-pressed={envColor === hex}
                    onClick={() => setEnvColor(hex)}
                    className={`w-10 h-10 rounded-lg border-2 ${
                      envColor === hex ? "border-terracotta-ink" : "border-border-subtle"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                addElementToPage({
                  id: uid("env"),
                  type: "ENVELOPE",
                  x: 24,
                  y: 66,
                  width: 50,
                  height: 22,
                  rotation: -2,
                  zIndex: 7,
                  isApproved: true,
                  content: {
                    envelopeColor: envColor,
                    stampId: "stamp-wax",
                    letterTitle: envTitle.trim() || "Buka surat ini",
                    letterBody: envBody.trim() || "Isi surat.",
                  },
                })
              }
              className="w-full min-h-[44px] rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
            >
              Tempel Amplop Surat
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex flex-col bg-desk text-ink">
      <ParallaxSilhouettes variant="workspace" />

      {/* Top Editor Bar (56px+) */}
      <header className="relative z-30 border-b border-border-subtle bg-surface px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Link
            href="/dashboard"
            className="min-h-[44px] px-3 inline-flex items-center rounded-lg border border-border-subtle bg-desk text-xs sm:text-sm font-medium text-ink hover:bg-surface-muted shrink-0"
          >
            Dashboard
          </Link>
          <label htmlFor="keepsake-title-input" className="sr-only">
            Judul keepsake
          </label>
          <input
            id="keepsake-title-input"
            type="text"
            value={keepsake.title}
            onChange={(e) => commitChange({ ...keepsake, title: e.target.value })}
            className="min-h-[40px] min-w-[120px] max-w-[260px] flex-1 rounded-lg border border-transparent hover:border-border-subtle focus:border-terracotta-ink bg-transparent px-2.5 font-display text-base sm:text-lg font-semibold text-ink truncate"
          />
          <span className="hidden lg:inline font-typewriter text-xs text-ink-secondary shrink-0">
            {saveLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            aria-label="Urungkan perubahan"
            className="min-h-[44px] min-w-[44px] rounded-lg border border-border-subtle bg-desk text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40"
          >
            <UndoIcon />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            aria-label="Ulangi perubahan"
            className="min-h-[44px] min-w-[44px] rounded-lg border border-border-subtle bg-desk text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40"
          >
            <RedoIcon />
          </button>
          <button
            type="button"
            onClick={() => setSfxEnabled((prev) => !prev)}
            aria-pressed={sfxEnabled}
            aria-label={sfxEnabled ? "Matikan efek suara kertas" : "Aktifkan efek suara kertas"}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-border-subtle bg-desk text-ink flex items-center justify-center hover:bg-surface-muted"
          >
            <SoundIcon muted={!sfxEnabled} />
          </button>
          <button
            type="button"
            onClick={() => setCollabOpen(true)}
            className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-surface text-xs sm:text-sm font-medium text-ink hover:bg-surface-muted inline-flex items-center gap-1.5"
          >
            <span>Kolaborasi</span>
            {pendingEntries.length > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-ochre text-ink text-[11px] font-bold">
                {pendingEntries.length}
              </span>
            )}
          </button>
          <Link
            href={`/k/${keepsake.slug}`}
            className="min-h-[44px] px-3 inline-flex items-center rounded-lg border border-border-subtle bg-surface text-xs sm:text-sm font-medium text-ink hover:bg-surface-muted"
          >
            Preview
          </Link>
          <button
            type="button"
            onClick={() => {
              setPubSlug(keepsake.slug);
              setPubPinEnabled(Boolean(keepsake.pinCode));
              setPubPin(keepsake.pinCode ?? "");
              setPubError(null);
              setPublishOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-lg bg-terracotta-ink text-surface text-xs sm:text-sm font-semibold hover:bg-[#964027] transition"
          >
            Publish
          </button>
        </div>
      </header>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`relative z-20 px-4 py-2.5 text-sm font-medium flex items-center justify-between gap-3 border-b ${
            notice.kind === "error"
              ? "bg-rose/15 text-rose-ink border-rose-ink/30"
              : "bg-sage/15 text-sage-ink border-sage-ink/30"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="min-h-[36px] px-2.5 rounded border border-current/25 text-xs"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Main 2-part Workspace: Desktop Left Panel + Center Craft Desk */}
      <div className="relative z-10 flex-1 flex min-h-0">
        <aside
          aria-label="Panel aset kanvas"
          className="hidden lg:block w-[290px] shrink-0 border-r border-border-subtle bg-surface"
        >
          {renderToolPanel()}
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col items-center justify-between px-4 py-5 sm:py-7 gap-4 overflow-y-auto"
        >
          {/* Floating Context Bar for selected element */}
          <div className="w-full max-w-xl min-h-[48px] flex items-center justify-center">
            {selectedEl ? (
              <div
                role="toolbar"
                aria-label="Aksi elemen terpilih"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 shadow-paper"
              >
                <button
                  type="button"
                  onClick={() => handleLayerStep(1)}
                  className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  Ke Depan
                </button>
                <button
                  type="button"
                  onClick={() => handleLayerStep(-1)}
                  className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  Ke Belakang
                </button>
                <button
                  type="button"
                  onClick={handleDuplicateSelected}
                  className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  Duplikat
                </button>
                {(selectedEl.type === "PHOTO_FLIP" ||
                  selectedEl.type === "TEXT_NOTE" ||
                  selectedEl.type === "ENVELOPE" ||
                  selectedEl.type === "VOICE_NOTE") && (
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(true)}
                    className="min-h-[40px] px-2.5 rounded-lg bg-desk text-xs font-semibold text-ink hover:bg-surface-muted"
                  >
                    Edit Konten
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteElement(selectedEl.id)}
                  className="min-h-[40px] px-2.5 rounded-lg text-xs font-semibold text-rose-ink hover:bg-rose/15"
                >
                  Hapus
                </button>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary text-center">
                Klik elemen di kanvas untuk geser, ubah ukuran, putar, atau edit isi. Keyboard: panah untuk geser, [ dan ] untuk putar.
              </p>
            )}
          </div>

          {/* Virtual Canvas */}
          <div className="w-full max-w-[340px] sm:max-w-[380px]">
            <CanvasStage
              backgroundId={currentPage.backgroundId}
              aspectRatio={keepsake.aspectRatio}
              elements={currentPage.elements}
              mode="editor"
              sfxEnabled={sfxEnabled}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpdateElement={handleUpdateElement}
              onDeleteElement={handleDeleteElement}
            />
          </div>

          {/* Page Switcher & Mobile Drawer Trigger */}
          <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-2 pt-2 pb-16 lg:pb-0">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Halaman keepsake">
              {keepsake.pages.map((pg, idx) => (
                <button
                  key={pg.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === pageIdx}
                  onClick={() => {
                    playPaperFlipSfx(sfxEnabled);
                    setPageIdx(idx);
                    setSelectedId(null);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-lg border text-xs font-semibold transition ${
                    idx === pageIdx
                      ? "bg-ink text-surface border-ink"
                      : "bg-surface text-ink border-border-subtle hover:bg-surface-muted"
                  }`}
                >
                  Hal. {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={handleAddPage}
                disabled={keepsake.pages.length >= FREE_LIMITS.maxPages}
                className="min-h-[44px] px-3 rounded-lg border border-dashed border-border-strong bg-surface text-xs font-medium text-ink hover:bg-surface-muted disabled:opacity-45"
              >
                + Halaman ({keepsake.pages.length}/{FREE_LIMITS.maxPages})
              </button>
            </div>

            {keepsake.pages.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteCurrentPage}
                className="min-h-[44px] px-3 rounded-lg text-xs font-medium text-rose-ink hover:bg-rose/15"
              >
                Hapus Hal. {pageIdx + 1}
              </button>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Trigger Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="font-typewriter text-xs text-ink-secondary">{saveLabel}</span>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="min-h-[44px] px-5 rounded-lg bg-terracotta-ink text-surface text-sm font-semibold"
        >
          Tambah Elemen & Kertas
        </button>
      </div>

      {/* Mobile Bottom Sheet Asset Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Panel aset kanvas"
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#1F1B18]/65"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="h-[76dvh] rounded-t-2xl bg-surface border-t border-border-subtle flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
              <span className="font-display text-base font-semibold text-ink">
                Panel Aset Kanvas
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-xs font-medium text-ink"
              >
                Tutup
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderToolPanel()}</div>
          </div>
        </div>
      )}

      {/* Edit Selected Element Content Modal */}
      {editModalOpen && selectedEl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-el-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/70 p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border-subtle bg-surface shadow-lifted p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="edit-el-title" className="font-display text-xl font-semibold text-ink">
                Edit Konten Elemen
              </h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-xs font-medium text-ink"
              >
                Selesai
              </button>
            </div>

            {selectedEl.type === "PHOTO_FLIP" && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="edit-cap" className="block text-xs font-medium text-ink">
                    Keterangan depan
                  </label>
                  <input
                    id="edit-cap"
                    type="text"
                    value={(selectedEl.content as PhotoFlipContent).captionFront}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as PhotoFlipContent),
                          captionFront: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="edit-back" className="block text-xs font-medium text-ink">
                    Pesan di balik foto
                  </label>
                  <textarea
                    id="edit-back"
                    rows={4}
                    value={(selectedEl.content as PhotoFlipContent).backMessage}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as PhotoFlipContent),
                          backMessage: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="edit-date" className="block text-xs font-medium text-ink">
                    Tanggal di balik foto
                  </label>
                  <input
                    id="edit-date"
                    type="text"
                    value={(selectedEl.content as PhotoFlipContent).backDate}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as PhotoFlipContent),
                          backDate: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
                  />
                </div>
              </div>
            )}

            {selectedEl.type === "TEXT_NOTE" && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="edit-note-txt" className="block text-xs font-medium text-ink">
                    Teks catatan
                  </label>
                  <textarea
                    id="edit-note-txt"
                    rows={4}
                    value={(selectedEl.content as TextNoteContent).text}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as TextNoteContent),
                          text: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-3 text-sm text-ink"
                  />
                </div>
              </div>
            )}

            {selectedEl.type === "ENVELOPE" && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="edit-env-t" className="block text-xs font-medium text-ink">
                    Judul amplop
                  </label>
                  <input
                    id="edit-env-t"
                    type="text"
                    value={(selectedEl.content as EnvelopeContent).letterTitle}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as EnvelopeContent),
                          letterTitle: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="edit-env-b" className="block text-xs font-medium text-ink">
                    Isi surat
                  </label>
                  <textarea
                    id="edit-env-b"
                    rows={5}
                    value={(selectedEl.content as EnvelopeContent).letterBody}
                    onChange={(e) =>
                      handleUpdateElement({
                        ...selectedEl,
                        content: {
                          ...(selectedEl.content as EnvelopeContent),
                          letterBody: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-desk/50 p-3 text-sm text-ink"
                  />
                </div>
              </div>
            )}

            {selectedEl.type === "VOICE_NOTE" && (
              <div>
                <label htmlFor="edit-voice-l" className="block text-xs font-medium text-ink">
                  Label kaset / piringan
                </label>
                <input
                  id="edit-voice-l"
                  type="text"
                  value={(selectedEl.content as VoiceNoteContent).label}
                  onChange={(e) =>
                    handleUpdateElement({
                      ...selectedEl,
                      content: {
                        ...(selectedEl.content as VoiceNoteContent),
                        label: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3 text-sm text-ink"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Collaboration & Approval Modal */}
      {collabOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="collab-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/70 p-4"
          onClick={() => setCollabOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-xl border border-border-subtle bg-surface shadow-lifted p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="collab-modal-title" className="font-display text-2xl font-semibold text-ink">
                  Kolaborasi Kontributor
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Teman tidak perlu login untuk menempelkan 1 foto dan pesan lewat tautan kartu pos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCollabOpen(false)}
                className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-xs font-medium text-ink"
              >
                Tutup
              </button>
            </div>

            <div className="space-y-3 rounded-lg border border-border-subtle bg-desk/60 p-4">
              <label className="flex items-center justify-between gap-3 text-sm font-medium text-ink">
                <span>Aktifkan tautan kontributor</span>
                <input
                  type="checkbox"
                  checked={keepsake.allowContribution && keepsake.invite.isActive}
                  onChange={(e) =>
                    commitChange({
                      ...keepsake,
                      allowContribution: e.target.checked,
                      invite: { ...keepsake.invite, isActive: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-terracotta-ink"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-sm font-medium text-ink">
                <span>Wajib persetujuan pembuat sebelum tampil</span>
                <input
                  type="checkbox"
                  checked={keepsake.requireApproval}
                  onChange={(e) =>
                    commitChange({ ...keepsake, requireApproval: e.target.checked })
                  }
                  className="w-5 h-5 accent-terracotta-ink"
                />
              </label>

              <div className="pt-2 border-t border-border-subtle">
                <p className="font-typewriter text-xs text-ink-secondary">
                  /contribute/{keepsake.invite.token} ({keepsake.invite.usedEntries}/{keepsake.invite.maxEntries} entri)
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyRelativeLink(`/contribute/${keepsake.invite.token}`, "Tautan kontributor")
                    }
                    className="min-h-[44px] px-4 rounded-lg bg-ink text-surface text-xs font-semibold"
                  >
                    Salin Tautan Kontributor
                  </button>
                  <Link
                    href={`/contribute/${keepsake.invite.token}`}
                    className="min-h-[44px] px-4 inline-flex items-center rounded-lg border border-border-subtle bg-surface text-xs font-medium text-ink"
                  >
                    Buka Form Kontributor
                  </Link>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-ink">
                Antrean Persetujuan ({pendingEntries.length})
              </h3>
              {pendingEntries.length === 0 ? (
                <p className="mt-2 text-sm text-ink-secondary">
                  Belum ada kiriman baru yang menunggu persetujuan.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {pendingEntries.map(({ pageId, pageOrder, element }) => (
                    <li
                      key={element.id}
                      className="rounded-lg border border-border-subtle bg-desk/50 p-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          {element.contributorName || "Kontributor"} ({element.type})
                        </p>
                        <p className="text-xs text-ink-secondary">
                          Halaman {pageOrder + 1}
                          {element.type === "PHOTO_FLIP"
                            ? `: ${(element.content as PhotoFlipContent).backMessage}`
                            : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveEntry(pageId, element.id, true)}
                          className="min-h-[40px] px-3 rounded-lg bg-sage-ink text-surface text-xs font-semibold"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproveEntry(pageId, element.id, false)}
                          className="min-h-[40px] px-3 rounded-lg border border-rose-ink/40 text-rose-ink text-xs font-semibold"
                        >
                          Tolak
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Publish & PIN Privacy Modal */}
      {publishOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/70 p-4"
          onClick={() => setPublishOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border-subtle bg-surface shadow-lifted p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="publish-modal-title" className="font-display text-2xl font-semibold text-ink">
                  Publikasikan Keepsake
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Atur alamat tautan penerima dan kunci PIN opsional.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="min-h-[44px] px-3 rounded-lg border border-border-subtle bg-desk text-xs font-medium text-ink"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleSavePublish} className="mt-5 space-y-4">
              <div>
                <label htmlFor="pub-slug" className="block text-sm font-medium text-ink">
                  Slug tautan publik
                </label>
                <div className="mt-1 flex items-center rounded-lg border border-border-subtle bg-desk/50 px-3 focus-within:ring-2 focus-within:ring-terracotta-ink focus-within:ring-offset-1">
                  <span className="font-typewriter text-xs text-ink-secondary">/k/</span>
                  <input
                    id="pub-slug"
                    type="text"
                    value={pubSlug}
                    onChange={(e) => setPubSlug(e.target.value)}
                    className="min-h-[44px] flex-1 bg-transparent px-1.5 text-sm text-ink"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-desk/45 p-3 text-sm font-medium text-ink">
                <span>Kunci halaman dengan PIN 4 sampai 6 digit</span>
                <input
                  type="checkbox"
                  checked={pubPinEnabled}
                  onChange={(e) => setPubPinEnabled(e.target.checked)}
                  className="w-5 h-5 accent-terracotta-ink"
                />
              </label>

              {pubPinEnabled && (
                <div>
                  <label htmlFor="pub-pin" className="block text-sm font-medium text-ink">
                    Kode PIN penerima
                  </label>
                  <input
                    id="pub-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pubPin}
                    onChange={(e) => setPubPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 2512"
                    className="mt-1 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3 font-typewriter tracking-widest text-base text-ink"
                  />
                </div>
              )}

              {pubError && (
                <p role="alert" className="text-sm font-medium text-rose-ink">
                  {pubError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => copyRelativeLink(`/k/${slugifyTitle(pubSlug || keepsake.title)}`, "Tautan penerima")}
                  className="min-h-[44px] px-3.5 rounded-lg border border-border-subtle bg-desk text-xs font-medium text-ink"
                >
                  Salin Tautan
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-terracotta-ink text-surface text-sm font-semibold hover:bg-[#964027] transition"
                >
                  Simpan & Publikasikan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
