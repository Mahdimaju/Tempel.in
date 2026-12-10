"use client";

import { useEffect, useRef, useState } from "react";
import {
  formatDuration,
  playCassetteClickSfx,
  playPaperFlipSfx,
  startDemoVoicePlayback,
  type DemoPlaybackHandle,
} from "@/lib/audio";
import { clampElementBounds } from "@/lib/keepsake-utils";
import type {
  AspectRatio,
  BackgroundId,
  CanvasElement,
  EnvelopeContent,
  PhotoFlipContent,
  StickerContent,
  TextNoteContent,
  VoiceNoteContent,
  WashiTapeContent,
} from "@/lib/types";
import {
  FlipIcon,
  getWashiStyle,
  PauseIcon,
  PlayIcon,
  StickerSvg,
} from "./CraftGraphics";

interface CanvasStageProps {
  backgroundId: BackgroundId;
  aspectRatio?: AspectRatio;
  elements: CanvasElement[];
  mode: "viewer" | "editor";
  sfxEnabled?: boolean;
  priorityFirstImage?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onUpdateElement?: (next: CanvasElement, commit?: boolean) => void;
  onDeleteElement?: (id: string) => void;
  onOpenLetter?: (envelope: EnvelopeContent) => void;
  className?: string;
}

const PAPER_CLASS: Record<BackgroundId, string> = {
  "kraft-paper": "paper-kraft-paper",
  "lined-cream": "paper-lined-cream",
  "vintage-grid": "paper-vintage-grid",
  "soft-linen": "paper-soft-linen",
};

function PolaroidElement({
  el,
  interactive,
  showHint,
  priority,
  sfxEnabled,
}: {
  el: CanvasElement;
  interactive: boolean;
  showHint: boolean;
  priority: boolean;
  sfxEnabled: boolean;
}) {
  const content = el.content as PhotoFlipContent;
  const [flipped, setFlipped] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const toggle = () => {
    if (!interactive) return;
    playPaperFlipSfx(sfxEnabled);
    setFlipped((prev) => !prev);
  };

  const frameBg =
    content.frameStyle === "polaroid-cream" ? "bg-[#F8F3E8]" : "bg-[#FCFBF8]";

  const body = (
    <div className="flip-scene w-full h-full">
      <div className="flip-inner" data-flipped={flipped ? "true" : "false"}>
        <div
          className={`flip-face flip-face-front ${frameBg} shadow-paper rounded-[3px] border border-[#E5DDD0] p-[8%] pb-[22%] flex flex-col`}
        >
          <div className="relative w-full flex-1 overflow-hidden bg-surface-muted rounded-[2px]">
            {!loaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface-muted text-ink-secondary text-[3.2cqw] font-sans">
                Mengembangkan foto...
              </div>
            )}
            <img
              src={content.imageUrl}
              alt={content.captionFront || "Foto kenangan polaroid"}
              width={480}
              height={480}
              fetchPriority={priority ? "high" : undefined}
              loading={priority ? "eager" : "lazy"}
              onLoad={() => setLoaded(true)}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </div>
          <div className="mt-[4%] flex items-center justify-between gap-1">
            <span className="font-hand text-ink text-[4.8cqw] leading-none truncate">
              {content.captionFront}
            </span>
            {interactive && showHint && !flipped && (
              <span className="inline-flex items-center gap-0.5 text-[2.8cqw] font-sans font-medium text-[#9E462C] shrink-0">
                <FlipIcon className="w-[3.4cqw] h-[3.4cqw]" />
                Balik
              </span>
            )}
          </div>
        </div>

        <div className="flip-face flip-face-back bg-[#F5EFE6] shadow-paper rounded-[3px] border border-[#DFD6C7] p-[9%] flex flex-col justify-between text-left">
          <div className="flex items-center justify-between border-b border-border-subtle pb-[3%]">
            <span className="font-typewriter text-[3cqw] text-ink-secondary">
              {content.backDate || "Catatan"}
            </span>
            <span className="inline-flex items-center gap-1 text-[2.8cqw] text-ink-secondary">
              <FlipIcon className="w-[3cqw] h-[3cqw]" />
              Depan
            </span>
          </div>
          <p className="font-hand text-ink text-[5.1cqw] leading-[1.2] my-auto overflow-y-auto">
            {content.backMessage}
          </p>
          {el.contributorName && (
            <p className="font-typewriter text-[2.9cqw] text-[#5B5048] pt-[3%] border-t border-border-subtle truncate">
              Oleh: {el.contributorName}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  if (!interactive) {
    return body;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={flipped}
      aria-label={`Foto polaroid ${content.captionFront}. ${flipped ? "Tampilkan sisi depan foto" : "Balik foto untuk membaca pesan"}`}
      className="w-full h-full text-left block rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta-ink"
    >
      {body}
    </button>
  );
}

function VoiceNoteElement({
  el,
  interactive,
  sfxEnabled,
}: {
  el: CanvasElement;
  interactive: boolean;
  sfxEnabled: boolean;
}) {
  const content = el.content as VoiceNoteContent;
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const demoHandleRef = useRef<DemoPlaybackHandle | null>(null);

  useEffect(() => {
    return () => {
      demoHandleRef.current?.stop();
      audioRef.current?.pause();
    };
  }, []);

  const togglePlay = () => {
    if (!interactive) return;
    playCassetteClickSfx(sfxEnabled);

    if (playing) {
      demoHandleRef.current?.stop();
      demoHandleRef.current = null;
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }

    if (content.audioUrl) {
      if (!audioRef.current) {
        const audio = new Audio(content.audioUrl);
        audio.onended = () => {
          setPlaying(false);
          setProgress(0);
        };
        audio.ontimeupdate = () => {
          if (audio.duration > 0) {
            setProgress(audio.currentTime / audio.duration);
          }
        };
        audioRef.current = audio;
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setPlaying(false));
      setPlaying(true);
      return;
    }

    setPlaying(true);
    setProgress(0);
    demoHandleRef.current = startDemoVoicePlayback(
      content.demoPreset || "sanur",
      (ratio) => setProgress(ratio),
      () => {
        setPlaying(false);
        setProgress(0);
      },
    );
  };

  const isVinyl = content.visualStyle === "vinyl-mini";

  const visual = isVinyl ? (
    <div className="w-full h-full rounded-[8px] bg-[#2C2621] text-[#FDFBF7] shadow-paper border border-[#453C35] px-[6%] py-[5%] flex items-center gap-[6%]">
      <div
        className={`relative aspect-square h-[82%] rounded-full bg-[#191512] border border-[#4D443D] flex items-center justify-center shrink-0 ${playing ? "reel-spinning" : ""}`}
      >
        <div className="w-[44%] h-[44%] rounded-full bg-terracotta border border-[#FDFBF7]/40 flex items-center justify-center">
          <div className="w-[24%] h-[24%] rounded-full bg-[#191512]" />
        </div>
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="font-typewriter text-[3.1cqw] leading-tight text-[#FDFBF7] truncate">
          {content.label}
        </p>
        <div className="mt-[4%] flex items-center gap-[5%]">
          <span className="inline-flex items-center justify-center w-[7.5cqw] h-[7.5cqw] min-w-[26px] min-h-[26px] rounded-full bg-terracotta-ink text-[#FDFBF7]">
            {playing ? <PauseIcon className="w-3 h-3" /> : <PlayIcon className="w-3 h-3" />}
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-[#4A413A] overflow-hidden">
            <div
              className="h-full bg-ochre transition-[width] duration-100"
              style={{ width: `${Math.max(playing ? 12 : 0, Math.round(progress * 100))}%` }}
            />
          </div>
          <span className="font-typewriter text-[2.7cqw] text-[#E3D8CA]">
            {formatDuration(content.durationSec)}
          </span>
        </div>
      </div>
    </div>
  ) : (
    <div className="w-full h-full rounded-[8px] bg-[#EFE3CE] shadow-paper border border-[#CBBBA3] p-[5%] flex flex-col justify-between text-ink">
      <div className="bg-[#FDFBF7] border border-[#DFD6C7] rounded-[3px] px-[5%] py-[2.5%] flex items-center justify-between gap-2">
        <span className="font-typewriter text-[3cqw] font-bold text-ink truncate">
          {content.label}
        </span>
        <span className="font-typewriter text-[2.7cqw] text-ink-secondary shrink-0">
          {formatDuration(content.durationSec)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-[4%] px-[3%] py-[2%]">
        <div
          className={`w-[7cqw] h-[7cqw] rounded-full border-2 border-ink bg-[#2C2621] flex items-center justify-center ${playing ? "reel-spinning" : ""}`}
        >
          <span className="w-[2.4cqw] h-[2.4cqw] rounded-full bg-[#FDFBF7]" />
        </div>
        <div className="flex-1 h-[5.5cqw] rounded-[3px] bg-[#2C2621] px-[5%] flex items-center gap-[4%]">
          <span className="inline-flex items-center justify-center w-[5cqw] h-[5cqw] text-[#FDFBF7] shrink-0">
            {playing ? <PauseIcon className="w-full h-full" /> : <PlayIcon className="w-full h-full" />}
          </span>
          <div className="flex-1 h-1 rounded-full bg-[#5A5048] overflow-hidden">
            <div
              className="h-full bg-ochre transition-[width] duration-100"
              style={{ width: `${Math.max(playing ? 10 : 0, Math.round(progress * 100))}%` }}
            />
          </div>
        </div>
        <div
          className={`w-[7cqw] h-[7cqw] rounded-full border-2 border-ink bg-[#2C2621] flex items-center justify-center ${playing ? "reel-spinning" : ""}`}
        >
          <span className="w-[2.4cqw] h-[2.4cqw] rounded-full bg-[#FDFBF7]" />
        </div>
      </div>
    </div>
  );

  if (!interactive) return visual;

  return (
    <button
      type="button"
      onClick={togglePlay}
      aria-pressed={playing}
      aria-label={`${playing ? "Jeda" : "Putar"} catatan suara ${content.label}`}
      className="w-full h-full block rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta-ink"
    >
      {visual}
    </button>
  );
}

function EnvelopeElement({
  el,
  interactive,
  sfxEnabled,
  onOpenLetter,
}: {
  el: CanvasElement;
  interactive: boolean;
  sfxEnabled: boolean;
  onOpenLetter?: (envelope: EnvelopeContent) => void;
}) {
  const content = el.content as EnvelopeContent;
  const [flapOpen, setFlapOpen] = useState(false);

  const handleOpen = () => {
    if (!interactive) return;
    playPaperFlipSfx(sfxEnabled);
    setFlapOpen(true);
    window.setTimeout(() => {
      onOpenLetter?.(content);
      setFlapOpen(false);
    }, 260);
  };

  const visual = (
    <div
      className="relative w-full h-full rounded-[5px] shadow-paper border border-[#C6B398] overflow-hidden flex flex-col justify-end p-[6%]"
      style={{ backgroundColor: content.envelopeColor || "#E8D5B7" }}
    >
      <div
        data-open={flapOpen ? "true" : "false"}
        className="envelope-flap absolute inset-x-0 top-0 h-[56%] pointer-events-none"
      >
        <svg viewBox="0 0 200 72" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 200,0 100,68" fill="#DEC7A4" stroke="#C0AB8E" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="relative z-10 flex items-center justify-between gap-2 pt-[18%]">
        <span className="font-hand text-ink text-[4.5cqw] leading-tight text-left line-clamp-2">
          {content.letterTitle}
        </span>
        <span className="w-[8cqw] h-[8cqw] min-w-[22px] min-h-[22px] rounded-full bg-terracotta-ink text-[#FDFBF7] flex items-center justify-center font-display text-[3cqw] shrink-0 shadow-sm">
          T
        </span>
      </div>
    </div>
  );

  if (!interactive) return visual;

  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label={`Buka amplop surat: ${content.letterTitle}`}
      className="w-full h-full block rounded-[5px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta-ink"
    >
      {visual}
    </button>
  );
}

function TextNoteElement({ el }: { el: CanvasElement }) {
  const content = el.content as TextNoteContent;
  const fontClass =
    content.fontFamily === "Courier Prime"
      ? "font-typewriter text-[3.3cqw] leading-snug"
      : content.fontFamily === "Reenie Beanie"
        ? "font-letter text-[6.2cqw] leading-tight"
        : "font-hand text-[5.4cqw] leading-tight";

  if (content.paperStyle === "typewriter-strip") {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-full bg-[#2C2621] text-[#FDFBF7] px-[6%] py-[4%] rounded-[2px] shadow-paper font-typewriter text-[3.2cqw] tracking-wide text-center">
          {content.text}
        </div>
      </div>
    );
  }

  if (content.paperStyle === "sticky-note") {
    return (
      <div
        className="w-full h-full shadow-paper border border-[#DDD0B5] rounded-[2px] p-[7%] flex items-center text-ink"
        style={{ backgroundColor: content.tint || "#F6E7C1" }}
      >
        <p className={`${fontClass} break-words w-full`}>{content.text}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full torn-note paper-lined-cream shadow-paper border border-[#DFD6C7] px-[8%] py-[6%] flex items-center text-ink">
      <p className={`${fontClass} break-words w-full`}>{content.text}</p>
    </div>
  );
}

export function LetterModal({
  envelope,
  onClose,
}: {
  envelope: EnvelopeContent | null;
  onClose: () => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!envelope) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [envelope, onClose]);

  if (!envelope) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/75 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md paper-lined-cream rounded-[8px] shadow-lifted border border-border-subtle p-6 sm:p-8 text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-3">
          <div>
            <p className="font-typewriter text-xs text-ink-secondary">Isi surat dalam amplop</p>
            <h2 id="letter-modal-title" className="font-display text-xl font-semibold text-ink mt-1">
              {envelope.letterTitle}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup surat"
            className="min-w-[44px] min-h-[44px] rounded-lg border border-border-subtle bg-surface text-ink hover:bg-surface-muted active:scale-95 transition flex items-center justify-center font-sans text-sm font-medium"
          >
            Tutup
          </button>
        </div>
        <p className="font-letter text-2xl sm:text-[1.75rem] leading-relaxed text-ink mt-5 whitespace-pre-line">
          {envelope.letterBody}
        </p>
      </div>
    </div>
  );
}

export function CanvasStage({
  backgroundId,
  aspectRatio = "9:16",
  elements,
  mode,
  sfxEnabled = true,
  priorityFirstImage = false,
  selectedId = null,
  onSelect,
  onUpdateElement,
  onDeleteElement,
  onOpenLetter,
  className = "",
}: CanvasStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const visibleElements =
    mode === "viewer"
      ? elements.filter((el) => el.isApproved)
      : elements;

  const sorted = [...visibleElements].sort((a, b) => a.zIndex - b.zIndex);
  const firstPhotoId = sorted.find((el) => el.type === "PHOTO_FLIP")?.id;

  const beginPointerTransform = (
    e: React.PointerEvent,
    el: CanvasElement,
    kind: "drag" | "resize" | "rotate",
  ) => {
    if (mode !== "editor" || !onUpdateElement || !stageRef.current) return;
    e.stopPropagation();
    onSelect?.(el.id);

    const rect = stageRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...el };
    const centerX = rect.left + ((el.x + el.width / 2) / 100) * rect.width;
    const centerY = rect.top + ((el.y + el.height / 2) / 100) * rect.height;
    const startAngle = Math.atan2(startY - centerY, startX - centerX);

    setDraggingId(el.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    let latest = orig;

    const handleMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startY) / rect.height) * 100;

      if (kind === "drag") {
        latest = clampElementBounds({
          ...orig,
          x: Number((orig.x + dxPct).toFixed(2)),
          y: Number((orig.y + dyPct).toFixed(2)),
        });
      } else if (kind === "resize") {
        latest = clampElementBounds({
          ...orig,
          width: Number((orig.width + dxPct).toFixed(2)),
          height: Number((orig.height + dyPct).toFixed(2)),
        });
      } else {
        const angle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
        const deltaDeg = ((angle - startAngle) * 180) / Math.PI;
        latest = clampElementBounds({
          ...orig,
          rotation: Math.round(orig.rotation + deltaDeg),
        });
      }
      onUpdateElement(latest, false);
    };

    const handleUp = () => {
      setDraggingId(null);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      onUpdateElement(latest, true);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleElementKeyDown = (e: React.KeyboardEvent, el: CanvasElement) => {
    if (mode !== "editor" || !onUpdateElement) return;
    const step = e.shiftKey ? 4 : 1;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, x: el.x - step }), true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, x: el.x + step }), true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, y: el.y - step }), true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, y: el.y + step }), true);
    } else if (e.key === "[") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, rotation: el.rotation - 5 }), true);
    } else if (e.key === "]") {
      e.preventDefault();
      onUpdateElement(clampElementBounds({ ...el, rotation: el.rotation + 5 }), true);
    } else if ((e.key === "Delete" || e.key === "Backspace") && onDeleteElement) {
      e.preventDefault();
      onDeleteElement(el.id);
    }
  };

  const aspectClass = aspectRatio === "4:5" ? "aspect-[4/5]" : "aspect-[9/16]";

  return (
    <div
      ref={stageRef}
      onClick={(e) => {
        if (mode === "editor" && e.target === e.currentTarget) {
          onSelect?.(null);
        }
      }}
      className={`keepsake-stage relative w-full ${aspectClass} ${PAPER_CLASS[backgroundId]} rounded-[10px] shadow-paper border border-border-subtle overflow-hidden select-none ${className}`}
    >
      <div className="paper-grain absolute inset-0 z-20" aria-hidden="true" />

      {sorted.map((el) => {
        const isSelected = mode === "editor" && selectedId === el.id;
        const isDragging = draggingId === el.id;
        const isInteractive = mode === "viewer";

        return (
          <div
            key={el.id}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              width: `${el.width}%`,
              height: `${el.height}%`,
              zIndex: el.zIndex,
              transform: `rotate(${el.rotation}deg) scale(${isDragging ? 1.03 : 1})`,
              transition: isDragging ? "none" : "transform 160ms ease",
            }}
            className={`absolute ${
              mode === "editor" ? "touch-none cursor-grab active:cursor-grabbing" : ""
            } ${isDragging ? "shadow-lifted" : ""} ${
              !el.isApproved && mode === "editor"
                ? "opacity-75 ring-2 ring-dashed ring-ochre"
                : ""
            } ${
              isSelected
                ? "ring-2 ring-terracotta-ink ring-offset-2 ring-offset-transparent"
                : ""
            }`}
            tabIndex={mode === "editor" ? 0 : undefined}
            role={mode === "editor" ? "group" : undefined}
            aria-label={
              mode === "editor"
                ? `Elemen ${el.type.toLowerCase()}. Gunakan panah untuk geser, kurung siku untuk putar, Delete untuk hapus.`
                : undefined
            }
            onPointerDown={(e) => {
              if (mode === "editor") beginPointerTransform(e, el, "drag");
            }}
            onKeyDown={(e) => handleElementKeyDown(e, el)}
          >
            {el.type === "PHOTO_FLIP" && (
              <PolaroidElement
                el={el}
                interactive={isInteractive}
                showHint={el.id === firstPhotoId}
                priority={priorityFirstImage && el.id === firstPhotoId}
                sfxEnabled={sfxEnabled}
              />
            )}

            {el.type === "VOICE_NOTE" && (
              <VoiceNoteElement
                el={el}
                interactive={isInteractive}
                sfxEnabled={sfxEnabled}
              />
            )}

            {el.type === "ENVELOPE" && (
              <EnvelopeElement
                el={el}
                interactive={isInteractive}
                sfxEnabled={sfxEnabled}
                onOpenLetter={onOpenLetter}
              />
            )}

            {el.type === "TEXT_NOTE" && <TextNoteElement el={el} />}

            {el.type === "STICKER" && (
              <div className="w-full h-full shadow-sticker">
                <StickerSvg assetId={(el.content as StickerContent).assetId} />
              </div>
            )}

            {el.type === "WASHI_TAPE" && (
              <div
                className="w-full h-full washi-tape"
                style={getWashiStyle((el.content as WashiTapeContent).tapeStyle)}
              />
            )}

            {isSelected && mode === "editor" && (
              <>
                <button
                  type="button"
                  aria-label="Putar elemen"
                  onPointerDown={(e) => beginPointerTransform(e, el, "rotate")}
                  className="absolute -top-9 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-surface border-2 border-terracotta-ink text-ink shadow-paper flex items-center justify-center text-xs font-semibold cursor-grab"
                  title="Tarik untuk putar"
                >
                  <FlipIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Ubah ukuran elemen"
                  onPointerDown={(e) => beginPointerTransform(e, el, "resize")}
                  className="absolute -bottom-3 -right-3 w-7 h-7 rounded-md bg-terracotta-ink border-2 border-surface text-surface shadow-paper flex items-center justify-center text-[10px] font-bold cursor-nwse-resize"
                  title="Tarik untuk ubah ukuran"
                >
                  +
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
