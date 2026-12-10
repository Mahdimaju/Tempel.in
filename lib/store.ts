import { useSyncExternalStore } from "react";
import {
  buildContributorElements,
  checkCreateKeepsakeQuota,
  clampElementBounds,
  countVoiceNotes,
  slugifyTitle,
  validatePinFormat,
} from "./keepsake-utils";
import { createElementsForTemplate, getSeedKeepsakes } from "./seed";
import {
  FREE_LIMITS,
  type Keepsake,
  type LocalSession,
  type TemplateKey,
} from "./types";

export {
  buildContributorElements,
  checkCreateKeepsakeQuota,
  clampElementBounds,
  countVoiceNotes,
  slugifyTitle,
  validatePinFormat,
};

const KEEPSAKES_KEY = "tempelin.v1.keepsakes";
const SESSION_KEY = "tempelin.v1.session";
const STORE_EVENT = "tempelin-store-change";

// shortcut: client-side localStorage persistence, upgrade to Prisma + Supabase API routes when DB env vars are configured.

let cachedKeepsakesRaw: string | null | undefined = undefined;
let cachedKeepsakesVal: Keepsake[] = [];
let cachedSessionRaw: string | null | undefined = undefined;
let cachedSessionVal: LocalSession | null = null;

function notifyStoreChange(): void {
  cachedKeepsakesRaw = undefined;
  cachedSessionRaw = undefined;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function subscribeStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(STORE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function loadKeepsakes(): Keepsake[] {
  if (typeof window === "undefined") {
    return getSeedKeepsakes();
  }
  try {
    const raw = window.localStorage.getItem(KEEPSAKES_KEY);
    if (!raw) {
      const seeded = getSeedKeepsakes();
      const serialized = JSON.stringify(seeded);
      window.localStorage.setItem(KEEPSAKES_KEY, serialized);
      cachedKeepsakesRaw = serialized;
      cachedKeepsakesVal = seeded;
      return seeded;
    }
    if (raw === cachedKeepsakesRaw) {
      return cachedKeepsakesVal;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = getSeedKeepsakes();
      const serialized = JSON.stringify(seeded);
      window.localStorage.setItem(KEEPSAKES_KEY, serialized);
      cachedKeepsakesRaw = serialized;
      cachedKeepsakesVal = seeded;
      return seeded;
    }
    cachedKeepsakesRaw = raw;
    cachedKeepsakesVal = parsed as Keepsake[];
    return cachedKeepsakesVal;
  } catch {
    return getSeedKeepsakes();
  }
}

export function saveKeepsakes(list: Keepsake[]): { ok: boolean; error?: string } {
  if (typeof window === "undefined") return { ok: true };
  try {
    const serialized = JSON.stringify(list);
    window.localStorage.setItem(KEEPSAKES_KEY, serialized);
    cachedKeepsakesRaw = serialized;
    cachedKeepsakesVal = list;
    notifyStoreChange();
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        "Penyimpanan browser penuh. Hapus media audio atau foto yang tidak terpakai lalu coba simpan lagi.",
    };
  }
}

export function useKeepsakesList(): Keepsake[] | null {
  return useSyncExternalStore(
    subscribeStore,
    () => loadKeepsakes(),
    () => null,
  );
}

export function useLocalSession(): LocalSession | null {
  return useSyncExternalStore(
    subscribeStore,
    () => loadSession(),
    () => null,
  );
}

export function getKeepsakeById(id: string): Keepsake | undefined {
  return loadKeepsakes().find((item) => item.id === id);
}

export function getKeepsakeBySlug(slug: string): Keepsake | undefined {
  return loadKeepsakes().find((item) => item.slug === slug);
}

export function getKeepsakeByInviteToken(token: string): Keepsake | undefined {
  return loadKeepsakes().find((item) => item.invite.token === token);
}

export function upsertKeepsake(updated: Keepsake): { ok: boolean; error?: string } {
  const list = loadKeepsakes();
  const nextUpdated: Keepsake = {
    ...updated,
    updatedAt: new Date().toISOString(),
  };
  const index = list.findIndex((item) => item.id === updated.id);
  const nextList =
    index >= 0
      ? list.map((item, i) => (i === index ? nextUpdated : item))
      : [nextUpdated, ...list];
  return saveKeepsakes(nextList);
}

export function createKeepsake(
  template: TemplateKey,
  customTitle?: string,
): { keepsake?: Keepsake; error?: string } {
  const existing = loadKeepsakes();
  const quotaError = checkCreateKeepsakeQuota(existing.length);
  if (quotaError) return { error: quotaError };

  const starter = createElementsForTemplate(template);
  const title = customTitle?.trim() || starter.defaultTitle;
  const baseSlug = slugifyTitle(title);
  let slug = baseSlug;
  let suffix = 2;
  while (existing.some((item) => item.slug === slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const now = new Date().toISOString();
  const id = `ks-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const token = `${baseSlug.slice(0, 14)}-${Math.random().toString(36).slice(2, 6)}`;

  const keepsake: Keepsake = {
    id,
    title,
    slug,
    description: starter.description,
    template,
    aspectRatio: "9:16",
    isPublished: false,
    pinCode: null,
    hideWatermark: false,
    allowContribution: template === "community",
    requireApproval: true,
    viewCount: 0,
    createdAt: now,
    updatedAt: now,
    invite: {
      token,
      maxEntries: FREE_LIMITS.maxContributors,
      usedEntries: 0,
      isActive: template === "community",
      promptNote:
        "Tempelkan 1 foto kenangan dan tulis pesan singkat di balik polaroid.",
    },
    pages: [
      {
        id: `pg-${Date.now().toString(36)}`,
        order: 0,
        backgroundId: starter.backgroundId,
        elements: starter.elements,
      },
    ],
  };

  const saved = saveKeepsakes([keepsake, ...existing]);
  if (!saved.ok) return { error: saved.error };
  return { keepsake };
}

export function deleteKeepsakeById(id: string): Keepsake[] {
  const next = loadKeepsakes().filter((item) => item.id !== id);
  saveKeepsakes(next);
  return next;
}

export function duplicateKeepsakeById(
  id: string,
): { keepsake?: Keepsake; error?: string } {
  const list = loadKeepsakes();
  const quotaError = checkCreateKeepsakeQuota(list.length);
  if (quotaError) return { error: quotaError };

  const source = list.find((item) => item.id === id);
  if (!source) return { error: "Keepsake tidak ditemukan." };

  const suffix = Math.random().toString(36).slice(2, 6);
  const now = new Date().toISOString();
  const copy: Keepsake = {
    ...JSON.parse(JSON.stringify(source)),
    id: `ks-${Date.now().toString(36)}-${suffix}`,
    title: `${source.title} (Salinan)`,
    slug: `${source.slug}-salinan-${suffix}`,
    isPublished: false,
    viewCount: 0,
    createdAt: now,
    updatedAt: now,
    invite: {
      ...source.invite,
      token: `${source.slug.slice(0, 10)}-${suffix}`,
      usedEntries: 0,
    },
  };

  const saved = saveKeepsakes([copy, ...list]);
  if (!saved.ok) return { error: saved.error };
  return { keepsake: copy };
}

export function resetSeedKeepsakes(): Keepsake[] {
  const seeded = getSeedKeepsakes();
  saveKeepsakes(seeded);
  return seeded;
}

export function incrementKeepsakeView(slug: string): void {
  const list = loadKeepsakes();
  const idx = list.findIndex((item) => item.slug === slug);
  if (idx < 0) return;
  const next = list.map((item, i) =>
    i === idx ? { ...item, viewCount: item.viewCount + 1 } : item,
  );
  saveKeepsakes(next);
}

export function submitContributorEntry(
  token: string,
  input: {
    contributorName: string;
    imageUrl: string;
    backMessage: string;
    stickerAssetId?: string;
    audioUrl?: string;
    audioDurationSec?: number;
  },
): {
  ok: boolean;
  requiresApproval?: boolean;
  keepsakeSlug?: string;
  keepsakeId?: string;
  error?: string;
} {
  const keepsake = getKeepsakeByInviteToken(token);
  if (!keepsake) return { ok: false, error: "Tautan kontributor tidak ditemukan." };
  if (!keepsake.allowContribution || !keepsake.invite.isActive) {
    return {
      ok: false,
      error: "Tautan kontributor sedang dinonaktifkan oleh pembuat.",
    };
  }
  if (keepsake.invite.usedEntries >= keepsake.invite.maxEntries) {
    return { ok: false, error: "Kuota kontributor untuk proyek ini sudah penuh." };
  }

  const lastIndex = Math.max(0, keepsake.pages.length - 1);
  const lastPage = keepsake.pages[lastIndex];
  const newElements = buildContributorElements(lastPage.elements.length, {
    ...input,
    isApproved: !keepsake.requireApproval,
  });

  const updated: Keepsake = {
    ...keepsake,
    invite: {
      ...keepsake.invite,
      usedEntries: keepsake.invite.usedEntries + 1,
    },
    pages: keepsake.pages.map((page, idx) =>
      idx === lastIndex
        ? { ...page, elements: [...page.elements, ...newElements] }
        : page,
    ),
  };

  const saved = upsertKeepsake(updated);
  if (!saved.ok) return { ok: false, error: saved.error };

  return {
    ok: true,
    requiresApproval: keepsake.requireApproval,
    keepsakeSlug: keepsake.slug,
    keepsakeId: keepsake.id,
  };
}

export function loadSession(): LocalSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw === cachedSessionRaw) {
      return cachedSessionVal;
    }
    if (!raw) {
      cachedSessionRaw = null;
      cachedSessionVal = null;
      return null;
    }
    const parsed = JSON.parse(raw) as LocalSession;
    cachedSessionRaw = raw;
    cachedSessionVal = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: LocalSession): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(session);
  window.localStorage.setItem(SESSION_KEY, serialized);
  cachedSessionRaw = serialized;
  cachedSessionVal = session;
  notifyStoreChange();
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  cachedSessionRaw = null;
  cachedSessionVal = null;
  notifyStoreChange();
}
