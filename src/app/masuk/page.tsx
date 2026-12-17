"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMuseum } from "@/components/Providers";
import { StateNotice } from "@/components/SiteChrome";

export default function LoginPage() {
  const router = useRouter();
  const { mode, curatorEmail, signIn } = useMuseum();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Masuk Kurator | PhotoCollect";
  }, []);

  if (mode === "local-preview") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <StateNotice
          kind="empty"
          title="Mode Pratinjau Lokal aktif"
          description="Autentikasi kurator memakai Supabase Auth. Karena .env.local belum terhubung ke proyek Supabase, kamu dapat langsung membuka dan mencoba seluruh fitur Ruang Kurator di perangkat ini."
          action={
            <Link
              href="/kurator"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)]"
            >
              Lanjut ke Ruang Kurator
            </Link>
          }
        />
      </div>
    );
  }

  if (curatorEmail) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <StateNotice
          kind="empty"
          title="Kamu sudah masuk sebagai kurator"
          description={`Sesi aktif untuk ${curatorEmail}.`}
          action={
            <Link
              href="/kurator"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
            >
              Buka Ruang Kurator
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Isi alamat email dan kata sandi terlebih dahulu.");
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.push("/kurator");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk ke akun kurator.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-[2px] border border-hairline bg-surface p-6 sm:p-8">
        <p className="font-mono-catalog text-xs text-ink-muted">AUTENTIKASI PEMILIK</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink">
          Masuk Ruang Kurator
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Gunakan akun email dan kata sandi yang terdaftar di Supabase Auth proyekmu.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-ink">
              Email Kurator
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@contoh.com"
              className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-ink">
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-[2px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-xs text-ink">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {submitting ? "Memeriksa akun..." : "Masuk ke Ruang Kurator"}
          </button>
        </form>
      </div>
    </div>
  );
}
