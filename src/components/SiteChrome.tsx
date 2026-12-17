"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  IconClose,
  IconFrameMark,
  IconMenu,
  IconMoon,
  IconSun,
} from "./Icons";
import { useMuseum, useTheme } from "./Providers";

const NAV_ITEMS = [
  { href: "/", label: "Lobi Museum" },
  { href: "/katalog", label: "Katalog" },
  { href: "/kurator", label: "Ruang Kurator" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { mode, curatorEmail } = useMuseum();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpenPath(null);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpenPath(null);
    triggerRef.current?.focus();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-wall">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-ink transition-colors hover:text-accent"
        >
          <IconFrameMark className="h-5 w-5 text-accent" />
          <span className="font-display text-2xl font-medium tracking-tight">
            PhotoCollect
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/ruang/")
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center border-b-2 px-3.5 text-sm transition-colors ${
                  active
                    ? "border-accent font-semibold text-accent"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {mode === "supabase" && !curatorEmail && (
            <Link
              href="/masuk"
              className="hidden min-h-[44px] items-center rounded-[4px] border border-edge px-3.5 text-sm font-medium text-ink transition-colors hover:bg-muted sm:inline-flex"
            >
              Masuk
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={
              theme === "light"
                ? "Ubah ke tema Galeri Malam"
                : "Ubah ke tema Galeri Siang"
            }
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[4px] border border-edge bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-muted active:scale-[0.98]"
          >
            {theme === "light" ? (
              <>
                <IconMoon className="h-4 w-4" />
                <span className="hidden sm:inline">Malam</span>
              </>
            ) : (
              <>
                <IconSun className="h-4 w-4" />
                <span className="hidden sm:inline">Siang</span>
              </>
            )}
          </button>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpenPath(pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-edge bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-muted md:hidden"
          >
            <IconMenu className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0"
            style={{ backgroundColor: "var(--scrim)" }}
            onClick={closeMenu}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi PhotoCollect"
            className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-hairline bg-wall p-5"
            style={{ boxShadow: "var(--shadow-modal)" }}
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <span className="font-display text-2xl font-medium text-ink">
                Navigasi
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeMenu}
                aria-label="Tutup menu navigasi"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-surface text-ink hover:bg-muted"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Navigasi seluler" className="mt-5 flex flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname.startsWith("/ruang/")
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpenPath(null)}
                    className={`flex min-h-[48px] items-center justify-between rounded-[4px] border px-4 text-base transition-colors ${
                      active
                        ? "border-accent bg-surface font-semibold text-accent"
                        : "border-transparent text-ink hover:bg-muted"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="font-mono-catalog text-xs">Aktif</span>}
                  </Link>
                );
              })}

              {mode === "supabase" && !curatorEmail && (
                <Link
                  href="/masuk"
                  onClick={() => setMenuOpenPath(null)}
                  className="mt-2 flex min-h-[48px] items-center justify-center rounded-[4px] bg-accent px-4 text-base font-medium text-accent-ink"
                >
                  Masuk Kurator
                </Link>
              )}
            </nav>

            <div className="mt-auto border-t border-hairline pt-4 text-xs text-ink-muted">
              Penyimpanan:{" "}
              <span className="font-medium text-ink">
                {mode === "supabase" ? "Cloud Supabase" : "Pratinjau Lokal"}
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { mode, status, wings, artworks } = useMuseum();

  return (
    <footer className="mt-20 border-t border-hairline bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-ink">
            <IconFrameMark className="h-4 w-4 text-accent" />
            <span className="font-display text-xl font-medium">PhotoCollect</span>
          </div>
          <p className="max-w-md text-sm text-ink-muted">
            Arsip fotografi pribadi dengan tata ruang pameran, plakat kuratorial, dan unduhan berkas asli.
          </p>
          <p className="font-mono-catalog text-xs text-ink-muted">
            {status === "ready"
              ? `${wings.length} ruang · ${artworks.length} karya · Mode ${
                  mode === "supabase" ? "Cloud Supabase" : "Pratinjau Lokal"
                }`
              : "Memuat ringkasan arsip..."}
          </p>
        </div>

        <nav aria-label="Tautan kaki halaman" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/" className="min-h-[44px] inline-flex items-center text-ink-muted hover:text-ink">
            Lobi Museum
          </Link>
          <Link href="/katalog" className="min-h-[44px] inline-flex items-center text-ink-muted hover:text-ink">
            Katalog Arsip
          </Link>
          <Link href="/kurator" className="min-h-[44px] inline-flex items-center text-ink-muted hover:text-ink">
            Ruang Kurator
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export function StateNotice({
  kind,
  title,
  description,
  action,
}: {
  kind: "loading" | "empty" | "error";
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const isError = kind === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`rounded-[2px] border px-6 py-10 sm:px-8 ${
        isError
          ? "border-danger bg-[var(--danger-bg)] text-ink"
          : "border-hairline bg-surface text-ink"
      }`}
    >
      <p className="font-mono-catalog text-xs text-ink-muted">
        {kind === "loading" ? "MEMUAT ARSIP" : isError ? "KENDALA MUAT" : "RUANG KOSONG"}
      </p>
      <h2 className="mt-2 font-display text-2xl font-medium sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-xl text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
