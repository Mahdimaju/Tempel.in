"use client";

import { useEffect, useRef, useState } from "react";
import { formatDuration } from "@/lib/audio";
import { FREE_LIMITS } from "@/lib/types";

interface VoiceRecorderControlProps {
  maxDurationSec?: number;
  onRecorded: (payload: { audioUrl: string; durationSec: number }) => void;
}

export function VoiceRecorderControl({
  maxDurationSec = FREE_LIMITS.maxVoiceDurationSec,
  onRecorded,
}: VoiceRecorderControlProps) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const stopTracks = () => {
    recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopTracks();
    };
  }, []);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const startRecording = async () => {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Browser ini tidak mendukung perekaman mikrofon langsung.");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      setError("MediaRecorder tidak tersedia di browser ini.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsed(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stopTracks();
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 2 * 1024 * 1024) {
          setError("Rekaman terlalu besar (maks. 2MB). Coba rekam pesan lebih singkat.");
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result);
          const dur = Math.max(1, elapsedRef.current);
          setPreviewUrl(dataUrl);
          onRecorded({ audioUrl: dataUrl, durationSec: dur });
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
        if (elapsedRef.current >= maxDurationSec) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setError("Akses mikrofon ditolak atau perangkat audio tidak ditemukan.");
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        {recording ? (
          <button
            type="button"
            onClick={stopRecording}
            className="min-h-[44px] flex-1 px-4 rounded-lg bg-rose-ink text-surface text-sm font-semibold hover:opacity-95 transition flex items-center justify-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-xs bg-surface" aria-hidden="true" />
            <span>
              Hentikan ({formatDuration(elapsed)} / {formatDuration(maxDurationSec)})
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={startRecording}
            className="min-h-[44px] flex-1 px-4 rounded-lg border border-border-subtle bg-desk text-ink text-sm font-semibold hover:bg-surface-muted transition"
          >
            Rekam Suara (maks. {maxDurationSec} dtk)
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-ink">
          {error}
        </p>
      )}

      {previewUrl && !recording && (
        <div className="rounded-lg border border-border-subtle bg-desk/60 p-2.5">
          <p className="text-xs text-ink-secondary mb-1.5">
            Rekaman siap ({formatDuration(elapsed || 1)}):
          </p>
          <audio controls src={previewUrl} className="w-full h-9" />
        </div>
      )}
    </div>
  );
}
