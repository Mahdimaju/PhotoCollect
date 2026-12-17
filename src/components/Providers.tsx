"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { extractPhotoInfo } from "@/lib/exif";
import {
  deleteLocalArtwork,
  deleteLocalWing,
  loadLocalMuseum,
  putLocalArtwork,
  putLocalWing,
} from "@/lib/local-db";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase-client";
import type {
  Artwork,
  CreateArtworkMeta,
  CreateWingInput,
  DataMode,
  ExhibitionWing,
  UpdateArtworkInput,
  UpdateWingInput,
} from "@/lib/types";
import {
  formatCatalogCode,
  slugifyTitle,
  validateCreateWing,
  validateImageFile,
  validateUpdateArtwork,
  validateUpdateWing,
} from "@/lib/validation";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme harus dipanggil di dalam Providers.");
  return ctx;
}

interface MuseumContextValue {
  mode: DataMode;
  status: "loading" | "ready" | "error";
  errorMessage: string | null;
  wings: ExhibitionWing[];
  artworks: Artwork[];
  curatorEmail: string | null;
  canEdit: boolean;
  refresh: () => Promise<void>;
  createWing: (input: CreateWingInput) => Promise<ExhibitionWing>;
  updateWing: (id: string, input: UpdateWingInput) => Promise<void>;
  reorderWing: (id: string, direction: "up" | "down") => Promise<void>;
  deleteWing: (id: string) => Promise<void>;
  uploadArtwork: (file: File, meta: CreateArtworkMeta) => Promise<Artwork>;
  updateArtwork: (id: string, input: UpdateArtworkInput) => Promise<void>;
  deleteArtwork: (id: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  downloadArtwork: (artwork: Artwork) => Promise<void>;
}

const MuseumContext = createContext<MuseumContextValue | null>(null);

export function useMuseum(): MuseumContextValue {
  const ctx = useContext(MuseumContext);
  if (!ctx) throw new Error("useMuseum harus dipanggil di dalam Providers.");
  return ctx;
}

const THEME_EVENT = "photocollect-theme-change";

function subscribeTheme(callback: () => void): () => void {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readClientTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "dark" ? "dark" : "light";
}

function readServerTheme(): Theme {
  return "light";
}

export function Providers({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, readClientTheme, readServerTheme);
  const mode: DataMode = isSupabaseConfigured() ? "supabase" : "local-preview";

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [wings, setWings] = useState<ExhibitionWing[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [curatorEmail, setCuratorEmail] = useState<string | null>(null);

  const objectUrlsRef = useRef<string[]>([]);

  const toggleTheme = useCallback(() => {
    const current = readClientTheme();
    const next: Theme = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("photocollect-theme", next);
    } catch {
      // Abaikan jika penyimpanan browser diblokir.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const clearObjectUrls = useCallback(() => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
  }, []);

  const fetchMuseumSnapshot = useCallback(async () => {
    if (mode === "supabase") {
      const supabase = createBrowserSupabase();
      const [userRes, wingsRes, artworksRes] = await Promise.all([
        supabase.auth.getUser(),
        fetch("/api/wings", { cache: "no-store" }),
        fetch("/api/artworks", { cache: "no-store" }),
      ]);

      if (!wingsRes.ok || !artworksRes.ok) {
        throw new Error("Gagal mengambil data ruang pameran dari server cloud.");
      }

      const wingsJson = (await wingsRes.json()) as { wings: ExhibitionWing[] };
      const artworksJson = (await artworksRes.json()) as { artworks: Artwork[] };
      return {
        wings: wingsJson.wings ?? [],
        artworks: artworksJson.artworks ?? [],
        curatorEmail: userRes.data.user?.email ?? null,
        objectUrls: [] as string[],
      };
    }

    const local = await loadLocalMuseum();
    return {
      wings: local.wings,
      artworks: local.artworks,
      curatorEmail: null as string | null,
      objectUrls: local.objectUrls,
    };
  }, [mode]);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setErrorMessage(null);
    try {
      const snap = await fetchMuseumSnapshot();
      clearObjectUrls();
      objectUrlsRef.current = snap.objectUrls;
      setWings(snap.wings);
      setArtworks(snap.artworks);
      setCuratorEmail(snap.curatorEmail);
      setStatus("ready");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat memuat arsip museum."
      );
      setStatus("error");
    }
  }, [fetchMuseumSnapshot, clearObjectUrls]);

  useEffect(() => {
    let active = true;
    fetchMuseumSnapshot()
      .then((snap) => {
        if (!active) {
          snap.objectUrls.forEach((u) => URL.revokeObjectURL(u));
          return;
        }
        clearObjectUrls();
        objectUrlsRef.current = snap.objectUrls;
        setWings(snap.wings);
        setArtworks(snap.artworks);
        setCuratorEmail(snap.curatorEmail);
        setErrorMessage(null);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Terjadi kendala saat memuat arsip museum."
        );
        setStatus("error");
      });

    return () => {
      active = false;
      clearObjectUrls();
    };
  }, [fetchMuseumSnapshot, clearObjectUrls]);

  const createWing = useCallback(
    async (input: CreateWingInput): Promise<ExhibitionWing> => {
      const check = validateCreateWing(input);
      if (!check.ok) throw new Error(check.error);

      if (mode === "supabase") {
        const res = await fetch("/api/wings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(check.data),
        });
        const json = (await res.json()) as { wing?: ExhibitionWing; error?: string };
        if (!res.ok || !json.wing) {
          throw new Error(json.error ?? "Gagal membuat ruang pameran baru.");
        }
        setWings((prev) => [...prev, json.wing!]);
        return json.wing;
      }

      const baseSlug = slugifyTitle(check.data.title);
      const exists = wings.some((w) => w.slug === baseSlug);
      const wing: ExhibitionWing = {
        id: `wing-${crypto.randomUUID()}`,
        slug: exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug,
        title: check.data.title,
        subtitle: check.data.subtitle ?? "",
        curatorialNote: check.data.curatorialNote ?? "",
        layoutStyle: check.data.layoutStyle,
        visibility: check.data.visibility,
        displayOrder: wings.length,
        createdAt: new Date().toISOString(),
      };
      await putLocalWing(wing);
      setWings((prev) => [...prev, wing]);
      return wing;
    },
    [mode, wings]
  );

  const updateWing = useCallback(
    async (id: string, input: UpdateWingInput) => {
      const check = validateUpdateWing(input);
      if (!check.ok) throw new Error(check.error);

      if (mode === "supabase") {
        const res = await fetch(`/api/wings/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(check.data),
        });
        const json = (await res.json()) as { wing?: ExhibitionWing; error?: string };
        if (!res.ok || !json.wing) {
          throw new Error(json.error ?? "Gagal memperbarui ruang pameran.");
        }
        setWings((prev) =>
          prev
            .map((w) => (w.id === id ? json.wing! : w))
            .sort((a, b) => a.displayOrder - b.displayOrder)
        );
        return;
      }

      const current = wings.find((w) => w.id === id);
      if (!current) throw new Error("Ruang pameran tidak ditemukan.");
      const updated: ExhibitionWing = { ...current, ...check.data };
      await putLocalWing(updated);
      setWings((prev) =>
        prev
          .map((w) => (w.id === id ? updated : w))
          .sort((a, b) => a.displayOrder - b.displayOrder)
      );
    },
    [mode, wings]
  );

  const reorderWing = useCallback(
    async (id: string, direction: "up" | "down") => {
      const sorted = [...wings].sort((a, b) => a.displayOrder - b.displayOrder);
      const index = sorted.findIndex((w) => w.id === id);
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) return;

      const current = sorted[index];
      const neighbor = sorted[targetIndex];
      const currentOrder = targetIndex;
      const neighborOrder = index;

      await Promise.all([
        updateWing(current.id, { displayOrder: currentOrder }),
        updateWing(neighbor.id, { displayOrder: neighborOrder }),
      ]);
    },
    [wings, updateWing]
  );

  const deleteWing = useCallback(
    async (id: string) => {
      if (mode === "supabase") {
        const res = await fetch(`/api/wings/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(json.error ?? "Gagal menghapus ruang pameran.");
        }
        setWings((prev) => prev.filter((w) => w.id !== id));
        setArtworks((prev) => prev.filter((a) => a.wingId !== id));
        return;
      }

      const victimIds = artworks.filter((a) => a.wingId === id).map((a) => a.id);
      await deleteLocalWing(id, victimIds);
      setWings((prev) => prev.filter((w) => w.id !== id));
      setArtworks((prev) => prev.filter((a) => a.wingId !== id));
    },
    [mode, artworks]
  );

  const uploadArtwork = useCallback(
    async (file: File, meta: CreateArtworkMeta): Promise<Artwork> => {
      const fileError = validateImageFile(file);
      if (fileError) throw new Error(fileError);
      const cleanTitle = meta.title.trim() || file.name.replace(/\.[^.]+$/, "");
      const extracted = await extractPhotoInfo(file);

      if (mode === "supabase") {
        const supabase = createBrowserSupabase();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Sesi kurator tidak aktif. Silakan masuk terlebih dahulu.");

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${user.id}/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from("museum-photos")
          .upload(storagePath, file, { contentType: file.type, upsert: false });

        if (uploadError) {
          throw new Error(`Gagal mengunggah berkas ke cloud: ${uploadError.message}`);
        }

        const res = await fetch("/api/artworks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wingId: meta.wingId,
            title: cleanTitle,
            caption: meta.caption ?? "",
            location: meta.location ?? "",
            capturedAt: meta.capturedAt ?? extracted.capturedAt,
            storagePath,
            originalFilename: file.name,
            mimeType: file.type,
            fileSizeBytes: file.size,
            width: extracted.width,
            height: extracted.height,
            exif: extracted.exif,
            isFeatured: Boolean(meta.isFeatured),
          }),
        });
        const json = (await res.json()) as { artwork?: Artwork; error?: string };
        if (!res.ok || !json.artwork) {
          await supabase.storage.from("museum-photos").remove([storagePath]);
          throw new Error(json.error ?? "Gagal menyimpan data karya.");
        }
        setArtworks((prev) => [...prev, json.artwork!]);
        return json.artwork;
      }

      const wingIndex = Math.max(1, wings.findIndex((w) => w.id === meta.wingId) + 1);
      const wingItemsCount = artworks.filter((a) => a.wingId === meta.wingId).length;
      const id = `art-${crypto.randomUUID()}`;
      const objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(objectUrl);

      const artwork: Artwork = {
        id,
        wingId: meta.wingId,
        catalogCode: formatCatalogCode(wingIndex, wingItemsCount + 1),
        title: cleanTitle,
        caption: meta.caption?.trim() ?? "",
        location: meta.location?.trim() ?? "",
        capturedAt: meta.capturedAt || extracted.capturedAt,
        storagePath: `local-blob:${id}`,
        imageUrl: objectUrl,
        originalFilename: file.name,
        mimeType: file.type,
        fileSizeBytes: file.size,
        width: extracted.width,
        height: extracted.height,
        exif: extracted.exif,
        isFeatured: Boolean(meta.isFeatured),
        isPlaceholder: false,
        displayOrder: wingItemsCount,
        createdAt: new Date().toISOString(),
      };

      await putLocalArtwork(artwork, file);
      setArtworks((prev) => [...prev, artwork]);
      return artwork;
    },
    [mode, wings, artworks]
  );

  const updateArtwork = useCallback(
    async (id: string, input: UpdateArtworkInput) => {
      const check = validateUpdateArtwork(input);
      if (!check.ok) throw new Error(check.error);

      if (mode === "supabase") {
        const res = await fetch(`/api/artworks/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(check.data),
        });
        const json = (await res.json()) as { artwork?: Artwork; error?: string };
        if (!res.ok || !json.artwork) {
          throw new Error(json.error ?? "Gagal memperbarui informasi karya.");
        }
        setArtworks((prev) => prev.map((a) => (a.id === id ? json.artwork! : a)));
        return;
      }

      const current = artworks.find((a) => a.id === id);
      if (!current) throw new Error("Karya tidak ditemukan.");
      const updated: Artwork = { ...current, ...check.data };
      await putLocalArtwork(updated);
      setArtworks((prev) => prev.map((a) => (a.id === id ? updated : a)));
    },
    [mode, artworks]
  );

  const deleteArtwork = useCallback(
    async (id: string) => {
      if (mode === "supabase") {
        const res = await fetch(`/api/artworks/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(json.error ?? "Gagal menghapus karya.");
        }
        setArtworks((prev) => prev.filter((a) => a.id !== id));
        return;
      }

      await deleteLocalArtwork(id);
      setArtworks((prev) => prev.filter((a) => a.id !== id));
    },
    [mode]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (mode !== "supabase") return;
      const supabase = createBrowserSupabase();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        throw new Error("Email atau kata sandi kurator tidak cocok.");
      }
      await refresh();
    },
    [mode, refresh]
  );

  const signOut = useCallback(async () => {
    if (mode !== "supabase") return;
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    setCuratorEmail(null);
    await refresh();
  }, [mode, refresh]);

  const downloadArtwork = useCallback(async (artwork: Artwork) => {
    const filename =
      artwork.originalFilename ||
      `${slugifyTitle(artwork.title)}.${artwork.mimeType.split("/")[1] || "jpg"}`;

    if (artwork.imageUrl.startsWith("data:") || artwork.imageUrl.startsWith("blob:")) {
      const a = document.createElement("a");
      a.href = artwork.imageUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    const res = await fetch(artwork.imageUrl);
    if (!res.ok) throw new Error("Gagal mengunduh berkas asli dari penyimpanan cloud.");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const canEdit = mode === "local-preview" || Boolean(curatorEmail);

  const themeValue = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  const museumValue = useMemo<MuseumContextValue>(
    () => ({
      mode,
      status,
      errorMessage,
      wings,
      artworks,
      curatorEmail,
      canEdit,
      refresh,
      createWing,
      updateWing,
      reorderWing,
      deleteWing,
      uploadArtwork,
      updateArtwork,
      deleteArtwork,
      signIn,
      signOut,
      downloadArtwork,
    }),
    [
      mode,
      status,
      errorMessage,
      wings,
      artworks,
      curatorEmail,
      canEdit,
      refresh,
      createWing,
      updateWing,
      reorderWing,
      deleteWing,
      uploadArtwork,
      updateArtwork,
      deleteArtwork,
      signIn,
      signOut,
      downloadArtwork,
    ]
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <MuseumContext.Provider value={museumValue}>{children}</MuseumContext.Provider>
    </ThemeContext.Provider>
  );
}
