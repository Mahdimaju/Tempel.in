"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ParallaxSilhouettes } from "@/components/ParallaxSilhouettes";
import { SiteHeader } from "@/components/SiteHeader";
import { saveSession } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const completeSignIn = (userName: string, userEmail: string) => {
    setSubmitting(true);
    saveSession({
      name: userName,
      email: userEmail,
      plan: "FREE",
      signedInAt: new Date().toISOString(),
    });
    window.setTimeout(() => {
      router.push("/dashboard");
    }, 220);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Masukkan alamat email yang valid (misalnya nama@contoh.com).");
      return;
    }

    setError(null);
    const derivedName = trimmedName || trimmedEmail.split("@")[0];
    completeSignIn(derivedName, trimmedEmail);
  };

  const handleQuickDemo = () => {
    setError(null);
    completeSignIn("Pembuat Lokal", "demo@tempel.in");
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <ParallaxSilhouettes variant="workspace" />
      <SiteHeader currentPath="/login" />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 flex items-center justify-center px-4 py-12 sm:py-16"
      >
        <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface shadow-paper p-6 sm:p-8">
          <p className="font-typewriter text-xs text-ink-secondary">
            Kartu akses pembuat
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1.5">
            Masuk ke meja kerjamu
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Kelola keepsake, tautan kontributor, dan kunci PIN. Pada versi pratinjau lokal ini, sesi disimpan di browser tanpa mengirim email sungguhan.
          </p>

          <button
            type="button"
            onClick={handleQuickDemo}
            disabled={submitting}
            className="mt-6 w-full min-h-[48px] px-4 rounded-lg border border-border-subtle bg-desk text-ink font-semibold text-sm hover:bg-surface-muted active:scale-[0.99] transition disabled:opacity-60"
          >
            {submitting ? "Membuka dashboard..." : "Masuk Cepat dengan Akun Lokal"}
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-secondary">
            <span className="h-px flex-1 bg-border-subtle" />
            <span>atau lewat tautan email lokal</span>
            <span className="h-px flex-1 bg-border-subtle" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-name" className="block text-sm font-medium text-ink">
                Nama panggilan (opsional)
              </label>
              <input
                id="login-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama panggilanmu"
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3.5 text-sm text-ink placeholder:text-ink-secondary/75 focus:bg-surface"
              />
            </div>

            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-ink">
                Alamat email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={error ? "true" : "false"}
                aria-describedby={error ? "login-error" : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="nama@contoh.com"
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-border-subtle bg-desk/50 px-3.5 text-sm text-ink placeholder:text-ink-secondary/75 focus:bg-surface"
              />
            </div>

            {error && (
              <p
                id="login-error"
                role="alert"
                className="rounded-lg border border-rose-ink/40 bg-rose/15 px-3.5 py-2.5 text-sm font-medium text-rose-ink"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-4 rounded-lg bg-terracotta-ink text-surface font-semibold text-sm hover:bg-[#964027] active:scale-[0.99] transition disabled:opacity-60"
            >
              {submitting ? "Memproses masuk..." : "Masuk ke Dashboard"}
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-secondary">
            Ingin melihat hasilnya dulu?{" "}
            <Link href="/k/senja-di-sanur" className="text-[#9E462C] font-medium underline underline-offset-4">
              Buka demo penerima
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
