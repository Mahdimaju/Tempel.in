let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playPaperFlipSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const duration = 0.09;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    const env = Math.sin((i / data.length) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.12;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  filter.Q.value = 1.2;

  source.connect(filter);
  filter.connect(ctx.destination);
  source.start();
}

export function playCassetteClickSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(240, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(75, ctx.currentTime + 0.045);

  gain.gain.setValueAtTime(0.14, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.055);
}

export function playStickerPopSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(320, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.06);

  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.075);
}

const DEMO_MELODIES: Record<"sanur" | "birthday" | "campus", number[]> = {
  sanur: [293.66, 369.99, 440.0, 554.37, 440.0, 369.99, 329.63, 440.0],
  birthday: [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 392.0],
  campus: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 293.66],
};

export interface DemoPlaybackHandle {
  stop: () => void;
}

export function startDemoVoicePlayback(
  preset: "sanur" | "birthday" | "campus",
  onProgress: (ratio: number) => void,
  onEnd: () => void,
): DemoPlaybackHandle {
  const ctx = getAudioContext();
  const notes = DEMO_MELODIES[preset];
  const stepMs = 480;
  const totalMs = notes.length * stepMs;
  const startedAt = Date.now();
  let stopped = false;
  const timers: number[] = [];

  if (ctx) {
    notes.forEach((freq, idx) => {
      const t = window.setTimeout(() => {
        if (stopped) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      }, idx * stepMs);
      timers.push(t);
    });
  }

  const intervalId = window.setInterval(() => {
    if (stopped) return;
    const elapsed = Date.now() - startedAt;
    const ratio = Math.min(1, elapsed / totalMs);
    onProgress(ratio);
    if (ratio >= 1) {
      cleanup();
      onEnd();
    }
  }, 80);

  function cleanup() {
    if (stopped) return;
    stopped = true;
    window.clearInterval(intervalId);
    timers.forEach((id) => window.clearTimeout(id));
  }

  return { stop: cleanup };
}

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export async function compressImageToDataUrl(
  file: File,
): Promise<{ dataUrl?: string; error?: string }> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { error: "Format foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran foto maksimal 2MB." };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ error: "Gagal membaca berkas foto." });
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ error: "Berkas gambar tidak valid." });
      img.onload = () => {
        const maxSide = 1000;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ dataUrl: String(reader.result) });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webp = canvas.toDataURL("image/webp", 0.8);
        resolve({ dataUrl: webp });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
