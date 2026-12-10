import type { CanvasElement, Keepsake } from "./types";

export const FREE_LIMITS = {
  maxKeepsakes: 3,
  maxPages: 3,
  maxVoiceNotes: 2,
  maxVoiceDurationSec: 30,
  maxContributors: 15,
} as const;

export function slugifyTitle(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || `keepsake-${Date.now().toString(36)}`;
}

export function validatePinFormat(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampElementBounds(el: CanvasElement): CanvasElement {
  const width = clampNumber(el.width, 10, 96);
  const height = clampNumber(el.height, 4, 88);
  const x = clampNumber(el.x, -4, 100 - width + 4);
  const y = clampNumber(el.y, -4, 100 - height + 4);
  const rotation = clampNumber(el.rotation, -180, 180);
  return { ...el, x, y, width, height, rotation };
}

export function countVoiceNotes(keepsake: Keepsake): number {
  return keepsake.pages.reduce(
    (sum, page) => sum + page.elements.filter((el) => el.type === "VOICE_NOTE").length,
    0,
  );
}

export function checkCreateKeepsakeQuota(existingCount: number): string | null {
  if (existingCount >= FREE_LIMITS.maxKeepsakes) {
    return `Akun Gratis mendukung maksimal ${FREE_LIMITS.maxKeepsakes} keepsake aktif. Hapus atau edit proyek yang sudah ada.`;
  }
  return null;
}

export function buildContributorElements(
  existingCount: number,
  input: {
    contributorName: string;
    imageUrl: string;
    backMessage: string;
    stickerAssetId?: string;
    audioUrl?: string;
    audioDurationSec?: number;
    isApproved: boolean;
  },
): CanvasElement[] {
  const slot = existingCount % 4;
  const slots = [
    { x: 10, y: 14, rotation: -3 },
    { x: 34, y: 24, rotation: 3 },
    { x: 14, y: 46, rotation: 2 },
    { x: 32, y: 52, rotation: -2.5 },
  ];
  const pos = slots[slot];
  const uid = () =>
    `contrib-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const today = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const created: CanvasElement[] = [
    clampElementBounds({
      id: uid(),
      type: "PHOTO_FLIP",
      x: pos.x,
      y: pos.y,
      width: 54,
      height: 38,
      rotation: pos.rotation,
      zIndex: 10 + existingCount,
      contributorName: input.contributorName,
      isApproved: input.isApproved,
      content: {
        imageUrl: input.imageUrl,
        frameStyle: "polaroid-white",
        captionFront: `Dari ${input.contributorName}`,
        backMessage: input.backMessage,
        backDate: today,
      },
    }),
  ];

  if (input.stickerAssetId) {
    created.push(
      clampElementBounds({
        id: uid(),
        type: "STICKER",
        x: pos.x + 42,
        y: Math.max(4, pos.y - 4),
        width: 18,
        height: 13,
        rotation: pos.rotation * -2,
        zIndex: 12 + existingCount,
        contributorName: input.contributorName,
        isApproved: input.isApproved,
        content: {
          assetId: input.stickerAssetId,
          label: "Stiker kontributor",
        },
      }),
    );
  }

  if (input.audioUrl) {
    created.push(
      clampElementBounds({
        id: uid(),
        type: "VOICE_NOTE",
        x: Math.min(46, pos.x + 4),
        y: Math.min(76, pos.y + 34),
        width: 48,
        height: 16,
        rotation: 1.5,
        zIndex: 11 + existingCount,
        contributorName: input.contributorName,
        isApproved: input.isApproved,
        content: {
          audioUrl: input.audioUrl,
          durationSec: Math.min(
            FREE_LIMITS.maxVoiceDurationSec,
            input.audioDurationSec || 10,
          ),
          label: `Suara ${input.contributorName}`,
          visualStyle: "cassette-retro",
        },
      }),
    );
  }

  return created;
}
