export type PlanTier = "FREE" | "PRO";

export type ElementType =
  | "PHOTO_FLIP"
  | "STICKER"
  | "WASHI_TAPE"
  | "TEXT_NOTE"
  | "VOICE_NOTE"
  | "ENVELOPE";

export type BackgroundId =
  | "kraft-paper"
  | "lined-cream"
  | "vintage-grid"
  | "soft-linen";

export type AspectRatio = "9:16" | "4:5";

export type TemplateKey = "birthday" | "wrapped" | "community" | "blank";

export interface PhotoFlipContent {
  imageUrl: string;
  frameStyle: "polaroid-white" | "polaroid-cream";
  captionFront: string;
  backMessage: string;
  backDate: string;
}

export interface VoiceNoteContent {
  audioUrl: string;
  demoPreset?: "sanur" | "birthday" | "campus";
  durationSec: number;
  label: string;
  visualStyle: "cassette-retro" | "vinyl-mini";
}

export interface TextNoteContent {
  text: string;
  fontFamily: "Caveat" | "Reenie Beanie" | "Courier Prime";
  paperStyle: "torn-lined-paper" | "sticky-note" | "typewriter-strip";
  tint?: string;
}

export interface EnvelopeContent {
  envelopeColor: string;
  stampId: "stamp-floral" | "stamp-post" | "stamp-wax";
  letterTitle: string;
  letterBody: string;
}

export interface StickerContent {
  assetId: string;
  label: string;
}

export interface WashiTapeContent {
  tapeStyle: "terracotta-stripe" | "sage-check" | "ochre-kraft" | "rose-dots";
  label: string;
}

export type ElementContent =
  | PhotoFlipContent
  | VoiceNoteContent
  | TextNoteContent
  | EnvelopeContent
  | StickerContent
  | WashiTapeContent;

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  content: ElementContent;
  contributorName?: string;
  isApproved: boolean;
}

export interface KeepsakePage {
  id: string;
  order: number;
  backgroundId: BackgroundId;
  elements: CanvasElement[];
}

export interface ContributorInvite {
  token: string;
  maxEntries: number;
  usedEntries: number;
  isActive: boolean;
  promptNote: string;
}

export interface Keepsake {
  id: string;
  title: string;
  slug: string;
  description: string;
  template: TemplateKey;
  aspectRatio: AspectRatio;
  isPublished: boolean;
  pinCode: string | null;
  hideWatermark: boolean;
  allowContribution: boolean;
  requireApproval: boolean;
  viewCount: number;
  pages: KeepsakePage[];
  invite: ContributorInvite;
  createdAt: string;
  updatedAt: string;
}

export interface LocalSession {
  email: string;
  name: string;
  plan: PlanTier;
  signedInAt: string;
}

export { FREE_LIMITS } from "./keepsake-utils";
