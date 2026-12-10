import type { WashiTapeContent } from "@/lib/types";

export function StickerSvg({
  assetId,
  className = "w-full h-full",
}: {
  assetId: string;
  className?: string;
}) {
  switch (assetId) {
    case "botanical-leaf":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M22 86 C36 62, 52 38, 80 14"
            stroke="#456852"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="42" cy="60" rx="16" ry="8" transform="rotate(-38 42 60)" fill="#6B8E78" />
          <ellipse cx="62" cy="54" rx="15" ry="7" transform="rotate(18 62 54)" fill="#587A65" />
          <ellipse cx="56" cy="34" rx="14" ry="7" transform="rotate(-32 56 34)" fill="#6B8E78" />
          <ellipse cx="74" cy="24" rx="10" ry="5" transform="rotate(12 74 24)" fill="#80A38D" />
        </svg>
      );
    case "postage-stamp":
      return (
        <svg viewBox="0 0 100 116" className={className} aria-hidden="true">
          <rect x="6" y="6" width="88" height="104" rx="4" fill="#FDFBF7" stroke="#C5B8A5" strokeWidth="2.5" strokeDasharray="4 4" />
          <rect x="16" y="16" width="68" height="84" fill="#EFE4D2" stroke="#C86446" strokeWidth="1.5" />
          <circle cx="50" cy="48" r="16" fill="#D9A05B" opacity="0.85" />
          <path d="M22 80 Q40 66 56 76 T78 72 L78 92 L22 92 Z" fill="#6B8E78" />
          <text x="50" y="30" textAnchor="middle" fontSize="9" fill="#2C2621" fontFamily="monospace">
            POS ID
          </text>
        </svg>
      );
    case "wax-seal":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M50 10 C64 8, 78 16, 86 28 C93 40, 92 58, 84 72 C75 85, 62 92, 46 90 C31 89, 16 80, 12 64 C8 48, 12 31, 24 20 C32 13, 41 11, 50 10 Z"
            fill="#AD4D31"
          />
          <circle cx="50" cy="50" r="28" fill="#C86446" stroke="#8C3B24" strokeWidth="2" />
          <path d="M50 34 C56 42, 56 58, 50 66 C44 58, 44 42, 50 34 Z" fill="#FDFBF7" opacity="0.85" />
        </svg>
      );
    case "paperclip-brass":
      return (
        <svg viewBox="0 0 64 110" className={className} aria-hidden="true">
          <path
            d="M22 84 V28 a10 10 0 0 1 20 0 V82 a16 16 0 0 1 -32 0 V38"
            fill="none"
            stroke="#9B7538"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M22 84 V28 a10 10 0 0 1 20 0 V82 a16 16 0 0 1 -32 0 V38"
            fill="none"
            stroke="#D9A05B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "ticket-stub":
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <path
            d="M6 6 h108 v20 a8 8 0 0 0 0 16 v20 h-108 v-20 a8 8 0 0 0 0 -16 z"
            fill="#EED9B7"
            stroke="#8C6D46"
            strokeWidth="2"
          />
          <line x1="82" y1="10" x2="82" y2="58" stroke="#8C6D46" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="18" y="30" fontSize="9.5" fill="#2C2621" fontFamily="monospace" fontWeight="700">
            KENANGAN
          </text>
          <text x="18" y="46" fontSize="8.5" fill="#6E6259" fontFamily="monospace">
            NO. 010
          </text>
          <text x="90" y="38" fontSize="8" fill="#AD4D31" fontFamily="monospace" fontWeight="700">
            OK
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <g fill="#FDFBF7" stroke="#DFD6C7" strokeWidth="1.5">
            <ellipse cx="50" cy="24" rx="10" ry="18" />
            <ellipse cx="50" cy="76" rx="10" ry="18" />
            <ellipse cx="24" cy="50" rx="18" ry="10" />
            <ellipse cx="76" cy="50" rx="18" ry="10" />
            <ellipse cx="32" cy="32" rx="14" ry="9" transform="rotate(45 32 32)" />
            <ellipse cx="68" cy="68" rx="14" ry="9" transform="rotate(45 68 68)" />
            <ellipse cx="68" cy="32" rx="14" ry="9" transform="rotate(-45 68 32)" />
            <ellipse cx="32" cy="68" rx="14" ry="9" transform="rotate(-45 32 68)" />
          </g>
          <circle cx="50" cy="50" r="14" fill="#D9A05B" />
        </svg>
      );
  }
}

export function getWashiStyle(style: WashiTapeContent["tapeStyle"]): React.CSSProperties {
  switch (style) {
    case "terracotta-stripe":
      return {
        backgroundColor: "#D9866A",
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(253,251,247,0.34) 0, rgba(253,251,247,0.34) 5px, transparent 5px, transparent 11px)",
      };
    case "sage-check":
      return {
        backgroundColor: "#89AA95",
        backgroundImage:
          "linear-gradient(to right, rgba(253,251,247,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(253,251,247,0.3) 1px, transparent 1px)",
        backgroundSize: "10px 10px",
      };
    case "rose-dots":
      return {
        backgroundColor: "#D69AA1",
        backgroundImage:
          "radial-gradient(rgba(253,251,247,0.5) 2px, transparent 2px)",
        backgroundSize: "10px 10px",
      };
    default:
      return {
        backgroundColor: "#E0B67D",
        backgroundImage:
          "repeating-linear-gradient(-35deg, rgba(44,38,33,0.08) 0, rgba(44,38,33,0.08) 2px, transparent 2px, transparent 9px)",
      };
  }
}

export function FlipIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M4 10a6 6 0 0 1 10.6-3.8" strokeLinecap="round" />
      <path d="M14.5 3.5v3.2h-3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 10a6 6 0 0 1-10.6 3.8" strokeLinecap="round" />
      <path d="M5.5 16.5v-3.2h3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 4.2 L16 10 L6 15.8 Z" />
    </svg>
  );
}

export function PauseIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <rect x="5" y="4" width="3.6" height="12" rx="1" />
      <rect x="11.4" y="4" width="3.6" height="12" rx="1" />
    </svg>
  );
}

export function SoundIcon({
  muted,
  className = "w-4 h-4",
}: {
  muted: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M4 7.5h3l4-3.2v11.4l-4-3.2H4z" strokeLinejoin="round" />
      {muted ? (
        <path d="M14 7.5l4 5m0-5l-4 5" strokeLinecap="round" />
      ) : (
        <>
          <path d="M14 7.2a4.2 4.2 0 0 1 0 5.6" strokeLinecap="round" />
          <path d="M16.2 5a7.2 7.2 0 0 1 0 10" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function LockIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <rect x="4" y="9" width="12" height="8" rx="2" />
      <path d="M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9" strokeLinecap="round" />
    </svg>
  );
}

export function UndoIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M6.5 7.5H13a4 4 0 1 1 0 8H9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 4.5L5.2 7.5l3.3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RedoIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M13.5 7.5H7a4 4 0 1 0 0 8h4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 4.5l3.3 3-3.3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
