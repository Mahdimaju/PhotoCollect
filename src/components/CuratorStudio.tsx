"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconArrowDown,
  IconArrowUp,
  IconBookmark,
  IconClose,
  IconDownload,
  IconEdit,
  IconGlobe,
  IconLock,
  IconTrash,
  IconUpload,
} from "@/components/Icons";
import { useMuseum } from "@/components/Providers";
import { StateNotice } from "@/components/SiteChrome";
import {
  LAYOUT_DESCRIPTIONS,
  LAYOUT_LABELS,
  type Artwork,
  type ExhibitionWing,
  type WingLayoutStyle,
  type WingVisibility,
} from "@/lib/types";
import { formatFileSize, validateImageFile } from "@/lib/validation";

type TabId = "unggah" | "ruang" | "pajangan";

export function CuratorStudio() {
  const searchParams = useSearchParams();
  const initialWingId = searchParams.get("ruang") ?? "";

  const {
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
    signOut,
    downloadArtwork,
  } = useMuseum();

  const [tabChoice, setTabChoice] = useState<{ forParam: string; tab: TabId } | null>(null);
  const activeTab: TabId =
    tabChoice && tabChoice.forParam === initialWingId ? tabChoice.tab : "unggah";
  const setActiveTab = (tab: TabId) => setTabChoice({ forParam: initialWingId, tab });
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // State tab Unggah
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [wingChoice, setWingChoice] = useState<{ forParam: string; wingId: string } | null>(null);
  const uploadWingId =
    wingChoice &&
    wingChoice.forParam === initialWingId &&
    wings.some((w) => w.id === wingChoice.wingId)
      ? wingChoice.wingId
      : wings.some((w) => w.id === initialWingId)
        ? initialWingId
        : (wings[0]?.id ?? "");
  const setSelectedWingId = (wingId: string) =>
    setWingChoice({ forParam: initialWingId, wingId });
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadLocation, setUploadLocation] = useState("");
  const [uploadDate, setUploadDate] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  // State tab Kelola Ruang
  const [newWingTitle, setNewWingTitle] = useState("");
  const [newWingSubtitle, setNewWingSubtitle] = useState("");
  const [newWingNote, setNewWingNote] = useState("");
  const [newWingLayout, setNewWingLayout] = useState<WingLayoutStyle>("editorial");
  const [newWingVisibility, setNewWingVisibility] = useState<WingVisibility>("public");
  const [savingWing, setSavingWing] = useState(false);

  const [editingWingId, setEditingWingId] = useState<string | null>(null);
  const [editWingForm, setEditWingForm] = useState<{
    title: string;
    subtitle: string;
    curatorialNote: string;
    layoutStyle: WingLayoutStyle;
    visibility: WingVisibility;
  } | null>(null);
  const [confirmDeleteWingId, setConfirmDeleteWingId] = useState<string | null>(null);

  // State tab Kelola Pajangan
  const [manageWingFilter, setManageWingFilter] = useState("all");
  const [editingArtId, setEditingArtId] = useState<string | null>(null);
  const [editArtForm, setEditArtForm] = useState<{
    title: string;
    wingId: string;
    location: string;
    capturedAt: string;
    caption: string;
    isFeatured: boolean;
  } | null>(null);
  const [confirmDeleteArtId, setConfirmDeleteArtId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Ruang Kurator | PhotoCollect";
  }, []);

  const managedArtworks = useMemo(() => {
    if (manageWingFilter === "all") return artworks;
    return artworks.filter((a) => a.wingId === manageWingFilter);
  }, [artworks, manageWingFilter]);

  const addFilesToQueue = (files: FileList | File[]) => {
    const incoming = Array.from(files);
    const valid: File[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      const err = validateImageFile(file);
      if (err) errors.push(err);
      else valid.push(file);
    }

    if (valid.length > 0) {
      setQueuedFiles((prev) => [...prev, ...valid]);
      if (valid.length === 1 && queuedFiles.length === 0 && !uploadTitle.trim()) {
        setUploadTitle(valid[0].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      }
    }

    if (errors.length > 0) {
      setFeedback({ kind: "err", text: errors.join(" ") });
    } else {
      setFeedback(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!uploadWingId) {
      setFeedback({ kind: "err", text: "Pilih ruang pameran tujuan terlebih dahulu." });
      return;
    }
    if (queuedFiles.length === 0) {
      setFeedback({ kind: "err", text: "Pilih minimal satu berkas foto untuk diunggah." });
      return;
    }

    let successCount = 0;
    const failedMessages: string[] = [];

    for (let i = 0; i < queuedFiles.length; i += 1) {
      const file = queuedFiles[i];
      setUploadProgress(`Mengunggah ${i + 1} dari ${queuedFiles.length} foto (${file.name})...`);
      try {
        const titleForFile =
          queuedFiles.length === 1 && uploadTitle.trim()
            ? uploadTitle.trim()
            : file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

        await uploadArtwork(file, {
          wingId: uploadWingId,
          title: titleForFile,
          location: uploadLocation,
          capturedAt: uploadDate || null,
          caption: uploadCaption,
          isFeatured: uploadFeatured,
        });
        successCount += 1;
      } catch (err) {
        failedMessages.push(
          err instanceof Error ? err.message : `Gagal mengunggah ${file.name}.`
        );
      }
    }

    setUploadProgress(null);
    if (successCount > 0) {
      setQueuedFiles([]);
      setUploadTitle("");
      setUploadCaption("");
      setUploadLocation("");
      setUploadDate("");
      setUploadFeatured(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }

    if (failedMessages.length > 0) {
      setFeedback({
        kind: "err",
        text: `${successCount} foto berhasil disimpan. Kendala: ${failedMessages.join(" ")}`,
      });
    } else {
      const targetWing = wings.find((w) => w.id === uploadWingId);
      setFeedback({
        kind: "ok",
        text: `${successCount} foto berhasil dipajang di ruang "${targetWing?.title ?? "pameran"}".`,
      });
    }
  };

  const handleCreateWing = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSavingWing(true);
    try {
      const created = await createWing({
        title: newWingTitle,
        subtitle: newWingSubtitle,
        curatorialNote: newWingNote,
        layoutStyle: newWingLayout,
        visibility: newWingVisibility,
      });
      setNewWingTitle("");
      setNewWingSubtitle("");
      setNewWingNote("");
      setNewWingLayout("editorial");
      setNewWingVisibility("public");
      setSelectedWingId(created.id);
      setFeedback({
        kind: "ok",
        text: `Ruang pameran "${created.title}" berhasil ditambahkan.`,
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Gagal menambah ruang pameran.",
      });
    } finally {
      setSavingWing(false);
    }
  };

  const startEditWing = (wing: ExhibitionWing) => {
    setEditingWingId(wing.id);
    setEditWingForm({
      title: wing.title,
      subtitle: wing.subtitle,
      curatorialNote: wing.curatorialNote,
      layoutStyle: wing.layoutStyle,
      visibility: wing.visibility,
    });
    setConfirmDeleteWingId(null);
  };

  const saveEditWing = async (wingId: string) => {
    if (!editWingForm) return;
    setFeedback(null);
    try {
      await updateWing(wingId, editWingForm);
      setEditingWingId(null);
      setEditWingForm(null);
      setFeedback({ kind: "ok", text: "Perubahan ruang pameran berhasil disimpan." });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Gagal memperbarui ruang.",
      });
    }
  };

  const startEditArtwork = (art: Artwork) => {
    setEditingArtId(art.id);
    setEditArtForm({
      title: art.title,
      wingId: art.wingId,
      location: art.location,
      capturedAt: art.capturedAt ?? "",
      caption: art.caption,
      isFeatured: art.isFeatured,
    });
    setConfirmDeleteArtId(null);
  };

  const saveEditArtwork = async (artId: string) => {
    if (!editArtForm) return;
    setFeedback(null);
    try {
      await updateArtwork(artId, {
        title: editArtForm.title,
        wingId: editArtForm.wingId,
        location: editArtForm.location,
        capturedAt: editArtForm.capturedAt || null,
        caption: editArtForm.caption,
        isFeatured: editArtForm.isFeatured,
      });
      setEditingArtId(null);
      setEditArtForm(null);
      setFeedback({ kind: "ok", text: "Plakat karya berhasil diperbarui." });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan perubahan karya.",
      });
    }
  };

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateNotice
          kind="loading"
          title="Membuka Ruang Kurator"
          description="Menyiapkan daftar ruang pameran dan alat pengelolaan arsip."
        />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateNotice
          kind="error"
          title="Ruang Kurator gagal dimuat"
          description={errorMessage ?? "Periksa koneksi ke penyimpanan."}
          action={
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
            >
              Muat Ulang
            </button>
          }
        />
      </div>
    );
  }

  if (mode === "supabase" && !canEdit) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <StateNotice
          kind="empty"
          title="Akses Ruang Kurator memerlukan masuk akun"
          description="Pengunjung bebas berkeliling di ruang pameran publik. Masuk dengan akun pemilik Supabase untuk mengunggah foto, membuat ruang baru, atau menyunting plakat."
          action={
            <Link
              href="/masuk"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)]"
            >
              Masuk sebagai Kurator
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-hairline pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-catalog text-xs text-ink-muted">STUDIO PENGELOLAAN</p>
          <h1
            className="mt-1.5 font-display font-medium text-ink"
            style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)" }}
          >
            Ruang Kurator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Unggah foto jepretan, atur ruang pameran beserta gaya dindingnya, dan lengkapi plakat cerita tiap karya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-[2px] border border-hairline bg-surface px-4 py-3 text-xs">
          <div>
            <p className="font-mono-catalog text-ink-muted">PENYIMPANAN AKTIF</p>
            <p className="mt-0.5 font-medium text-ink">
              {mode === "supabase"
                ? `Cloud Supabase (${curatorEmail})`
                : "Pratinjau Lokal (IndexedDB Browser)"}
            </p>
          </div>
          {mode === "supabase" && curatorEmail && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-edge px-3 text-xs font-medium text-ink hover:bg-muted"
            >
              Keluar
            </button>
          )}
        </div>
      </header>

      {feedback && (
        <div
          role={feedback.kind === "err" ? "alert" : "status"}
          aria-live="polite"
          className={`mt-6 flex items-start justify-between gap-4 rounded-[2px] border px-4 py-3.5 text-sm ${
            feedback.kind === "err"
              ? "border-danger bg-[var(--danger-bg)] text-ink"
              : "border-accent bg-surface text-ink"
          }`}
        >
          <p>{feedback.text}</p>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup pemberitahuan"
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center text-ink-muted hover:text-ink"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tab Navigasi Kurator */}
      <div
        role="tablist"
        aria-label="Bagian Ruang Kurator"
        className="mt-8 flex flex-wrap gap-2 border-b border-hairline pb-3"
      >
        {(
          [
            { id: "unggah", label: "Unggah Karya" },
            { id: "ruang", label: `Kelola Ruang (${wings.length})` },
            { id: "pajangan", label: `Kelola Pajangan (${artworks.length})` },
          ] as Array<{ id: TabId; label: string }>
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] rounded-[4px] border px-4 text-sm font-medium transition-colors ${
                selected
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-hairline bg-surface text-ink-muted hover:border-edge hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* PANEL 1: UNGGAH KARYA */}
      {activeTab === "unggah" && (
        <section
          id="panel-unggah"
          role="tabpanel"
          aria-labelledby="tab-unggah"
          className="mt-8"
        >
          {wings.length === 0 ? (
            <StateNotice
              kind="empty"
              title="Buat ruang pameran sebelum mengunggah foto"
              description="Setiap foto perlu ditempatkan pada minimal satu ruang pameran."
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab("ruang")}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
                >
                  Buat Ruang Pertama
                </button>
              }
            />
          ) : (
            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files.length > 0) {
                      addFilesToQueue(e.dataTransfer.files);
                    }
                  }}
                  className={`flex flex-col items-center justify-center rounded-[2px] border-2 border-dashed px-6 py-12 text-center transition-colors ${
                    dragActive
                      ? "border-accent bg-muted"
                      : "border-edge bg-surface"
                  }`}
                >
                  <IconUpload className="h-7 w-7 text-accent" />
                  <p className="mt-3 font-display text-2xl font-medium text-ink">
                    Tarik foto ke sini atau pilih berkas
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    JPG, PNG, WebP, atau AVIF (maks. 15 MB per foto). Dimensi dan data kamera EXIF dibaca otomatis.
                  </p>
                  <label
                    htmlFor="input-berkas-foto"
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-[4px] border border-edge bg-wall px-4 text-sm font-medium text-ink hover:bg-muted"
                  >
                    Pilih Foto dari Perangkat
                  </label>
                  <input
                    ref={fileInputRef}
                    id="input-berkas-foto"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        addFilesToQueue(e.target.files);
                      }
                    }}
                    className="sr-only"
                  />
                </div>

                {queuedFiles.length > 0 && (
                  <div className="rounded-[2px] border border-hairline bg-surface p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-mono-catalog text-xs text-ink-muted">
                        ANTRIAN UNGGAH ({queuedFiles.length} BERKAS)
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQueuedFiles([]);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="text-xs font-medium text-danger hover:underline"
                      >
                        Kosongkan Antrian
                      </button>
                    </div>
                    <ul className="mt-3 divide-y divide-hairline">
                      {queuedFiles.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{file.name}</p>
                            <p className="font-mono-catalog text-ink-muted">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Hapus ${file.name} dari antrian`}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[4px] text-ink-muted hover:bg-muted hover:text-ink"
                          >
                            <IconClose className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-4 rounded-[2px] border border-hairline bg-surface p-5 sm:p-6 lg:col-span-6">
                <h2 className="font-display text-2xl font-medium text-ink">
                  Detail Plakat Karya
                </h2>

                <div>
                  <label htmlFor="upload-wing" className="block text-xs font-medium text-ink">
                    Ruang Pameran Tujuan
                  </label>
                  <select
                    id="upload-wing"
                    value={uploadWingId}
                    onChange={(e) => setSelectedWingId(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                  >
                    {wings.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title} ({LAYOUT_LABELS[w.layoutStyle]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="upload-title" className="block text-xs font-medium text-ink">
                    Judul Karya {queuedFiles.length > 1 ? "(otomatis memakai nama berkas untuk unggah banyak)" : ""}
                  </label>
                  <input
                    id="upload-title"
                    type="text"
                    value={uploadTitle}
                    disabled={queuedFiles.length > 1}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Contoh: Kabut Pagi di Lembah"
                    className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink placeholder:text-ink-muted disabled:opacity-60"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="upload-location" className="block text-xs font-medium text-ink">
                      Lokasi Pengambilan (opsional)
                    </label>
                    <input
                      id="upload-location"
                      type="text"
                      value={uploadLocation}
                      onChange={(e) => setUploadLocation(e.target.value)}
                      placeholder="Kota atau tempat"
                      className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink placeholder:text-ink-muted"
                    />
                  </div>
                  <div>
                    <label htmlFor="upload-date" className="block text-xs font-medium text-ink">
                      Tanggal Jepret (opsional, otomatis dari EXIF)
                    </label>
                    <input
                      id="upload-date"
                      type="date"
                      value={uploadDate}
                      onChange={(e) => setUploadDate(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="upload-caption" className="block text-xs font-medium text-ink">
                    Cerita / Catatan Plakat (opsional)
                  </label>
                  <textarea
                    id="upload-caption"
                    rows={3}
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                    placeholder="Cerita singkat di balik momen jepretan ini..."
                    className="mt-1.5 w-full rounded-[4px] border border-edge bg-wall p-3 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>

                <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={uploadFeatured}
                    onChange={(e) => setUploadFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Tampilkan juga pada Dinding Karya Pilihan di Lobi</span>
                </label>

                {uploadProgress && (
                  <p role="status" className="font-mono-catalog text-xs text-accent">
                    {uploadProgress}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={Boolean(uploadProgress)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <IconUpload className="h-4 w-4" />
                  <span>
                    {uploadProgress
                      ? "Sedang Mengunggah..."
                      : `Simpan & Pajang ${queuedFiles.length > 0 ? `(${queuedFiles.length} Foto)` : "Foto"}`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* PANEL 2: KELOLA RUANG */}
      {activeTab === "ruang" && (
        <section
          id="panel-ruang"
          role="tabpanel"
          aria-labelledby="tab-ruang"
          className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12"
        >
          <form
            onSubmit={handleCreateWing}
            className="space-y-4 rounded-[2px] border border-hairline bg-surface p-5 sm:p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="font-display text-2xl font-medium text-ink">
              Tambah Ruang Pameran
            </h2>

            <div>
              <label htmlFor="wing-title" className="block text-xs font-medium text-ink">
                Nama Ruang (Section)
              </label>
              <input
                id="wing-title"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={newWingTitle}
                onChange={(e) => setNewWingTitle(e.target.value)}
                placeholder="Contoh: Arsitektur Malam"
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label htmlFor="wing-subtitle" className="block text-xs font-medium text-ink">
                Subjudul Singkat (opsional)
              </label>
              <input
                id="wing-subtitle"
                type="text"
                maxLength={140}
                value={newWingSubtitle}
                onChange={(e) => setNewWingSubtitle(e.target.value)}
                placeholder="Ringkasan satu baris untuk Denah Lobi"
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label htmlFor="wing-note" className="block text-xs font-medium text-ink">
                Catatan Kurator (opsional)
              </label>
              <textarea
                id="wing-note"
                rows={3}
                maxLength={600}
                value={newWingNote}
                onChange={(e) => setNewWingNote(e.target.value)}
                placeholder="Pengantar cerita yang tampil di bagian atas ruang pameran..."
                className="mt-1.5 w-full rounded-[4px] border border-edge bg-wall p-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div>
              <label htmlFor="wing-layout" className="block text-xs font-medium text-ink">
                Gaya Dinding Pameran
              </label>
              <select
                id="wing-layout"
                value={newWingLayout}
                onChange={(e) => setNewWingLayout(e.target.value as WingLayoutStyle)}
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
              >
                <option value="editorial">{LAYOUT_LABELS.editorial}</option>
                <option value="corridor">{LAYOUT_LABELS.corridor}</option>
                <option value="archival">{LAYOUT_LABELS.archival}</option>
              </select>
              <p className="mt-1.5 text-xs text-ink-muted">
                {LAYOUT_DESCRIPTIONS[newWingLayout]}
              </p>
            </div>

            <div>
              <label htmlFor="wing-visibility" className="block text-xs font-medium text-ink">
                Visibilitas Ruang
              </label>
              <select
                id="wing-visibility"
                value={newWingVisibility}
                onChange={(e) => setNewWingVisibility(e.target.value as WingVisibility)}
                className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
              >
                <option value="public">Publik (tampil untuk semua pengunjung)</option>
                <option value="private">Privat (khusus pemilik setelah login)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingWing}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {savingWing ? "Menyimpan Ruang..." : "Buat Ruang Pameran"}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-2xl font-medium text-ink">
              Daftar Sayap Ruang ({wings.length})
            </h2>

            {wings.length === 0 ? (
              <StateNotice
                kind="empty"
                title="Belum ada ruang pameran"
                description="Gunakan formulir di samping untuk membuat ruang pertamamu."
              />
            ) : (
              <ul className="space-y-4">
                {wings.map((wing, idx) => {
                  const count = artworks.filter((a) => a.wingId === wing.id).length;
                  const isEditing = editingWingId === wing.id && editWingForm;

                  return (
                    <li
                      key={wing.id}
                      className="rounded-[2px] border border-hairline bg-surface p-5"
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div>
                            <label htmlFor={`edit-wing-title-${wing.id}`} className="block text-xs font-medium text-ink">
                              Nama Ruang
                            </label>
                            <input
                              id={`edit-wing-title-${wing.id}`}
                              type="text"
                              value={editWingForm.title}
                              onChange={(e) =>
                                setEditWingForm({ ...editWingForm, title: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-wing-sub-${wing.id}`} className="block text-xs font-medium text-ink">
                              Subjudul
                            </label>
                            <input
                              id={`edit-wing-sub-${wing.id}`}
                              type="text"
                              value={editWingForm.subtitle}
                              onChange={(e) =>
                                setEditWingForm({ ...editWingForm, subtitle: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-wing-note-${wing.id}`} className="block text-xs font-medium text-ink">
                              Catatan Kurator
                            </label>
                            <textarea
                              id={`edit-wing-note-${wing.id}`}
                              rows={2}
                              value={editWingForm.curatorialNote}
                              onChange={(e) =>
                                setEditWingForm({
                                  ...editWingForm,
                                  curatorialNote: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-[4px] border border-edge bg-wall p-2.5 text-sm text-ink"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label htmlFor={`edit-wing-layout-${wing.id}`} className="block text-xs font-medium text-ink">
                                Gaya Dinding
                              </label>
                              <select
                                id={`edit-wing-layout-${wing.id}`}
                                value={editWingForm.layoutStyle}
                                onChange={(e) =>
                                  setEditWingForm({
                                    ...editWingForm,
                                    layoutStyle: e.target.value as WingLayoutStyle,
                                  })
                                }
                                className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                              >
                                <option value="editorial">{LAYOUT_LABELS.editorial}</option>
                                <option value="corridor">{LAYOUT_LABELS.corridor}</option>
                                <option value="archival">{LAYOUT_LABELS.archival}</option>
                              </select>
                            </div>
                            <div>
                              <label htmlFor={`edit-wing-vis-${wing.id}`} className="block text-xs font-medium text-ink">
                                Visibilitas
                              </label>
                              <select
                                id={`edit-wing-vis-${wing.id}`}
                                value={editWingForm.visibility}
                                onChange={(e) =>
                                  setEditWingForm({
                                    ...editWingForm,
                                    visibility: e.target.value as WingVisibility,
                                  })
                                }
                                className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                              >
                                <option value="public">Publik</option>
                                <option value="private">Privat</option>
                              </select>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => void saveEditWing(wing.id)}
                              className="min-h-[44px] rounded-[4px] bg-accent px-4 text-xs font-medium text-accent-ink"
                            >
                              Simpan Perubahan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingWingId(null);
                                setEditWingForm(null);
                              }}
                              className="min-h-[44px] rounded-[4px] border border-edge px-4 text-xs font-medium text-ink hover:bg-muted"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 font-mono-catalog text-xs text-ink-muted">
                              <span className="text-accent">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <span>· {LAYOUT_LABELS[wing.layoutStyle]}</span>
                              <span>· {count} karya</span>
                              <span className="inline-flex items-center gap-1">
                                {wing.visibility === "private" ? (
                                  <>
                                    <IconLock className="h-3 w-3" /> Privat
                                  </>
                                ) : (
                                  <>
                                    <IconGlobe className="h-3 w-3" /> Publik
                                  </>
                                )}
                              </span>
                            </div>
                            <h3 className="mt-1 font-display text-2xl font-medium text-ink">
                              {wing.title}
                            </h3>
                            {wing.subtitle && (
                              <p className="mt-1 text-sm text-ink-muted">{wing.subtitle}</p>
                            )}
                            <Link
                              href={`/ruang/${wing.slug}`}
                              className="mt-2 inline-block text-xs font-medium text-accent hover:underline"
                            >
                              Buka Ruang Pameran
                            </Link>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => void reorderWing(wing.id, "up")}
                              aria-label={`Naikkan urutan ruang ${wing.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted disabled:opacity-40"
                            >
                              <IconArrowUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === wings.length - 1}
                              onClick={() => void reorderWing(wing.id, "down")}
                              aria-label={`Turunkan urutan ruang ${wing.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted disabled:opacity-40"
                            >
                              <IconArrowDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditWing(wing)}
                              aria-label={`Sunting ruang ${wing.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
                            >
                              <IconEdit className="h-4 w-4" />
                            </button>

                            {confirmDeleteWingId === wing.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteWing(wing.id);
                                    setConfirmDeleteWingId(null);
                                    setFeedback({
                                      kind: "ok",
                                      text: `Ruang "${wing.title}" beserta isinya telah dihapus.`,
                                    });
                                  }}
                                  className="min-h-[44px] rounded-[4px] bg-danger px-3 text-xs font-medium text-danger-ink"
                                >
                                  Konfirmasi Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteWingId(null)}
                                  className="min-h-[44px] rounded-[4px] border border-edge px-3 text-xs text-ink"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteWingId(wing.id)}
                                aria-label={`Hapus ruang ${wing.title}`}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-danger hover:bg-[var(--danger-bg)]"
                              >
                                <IconTrash className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* PANEL 3: KELOLA PAJANGAN */}
      {activeTab === "pajangan" && (
        <section
          id="panel-pajangan"
          role="tabpanel"
          aria-labelledby="tab-pajangan"
          className="mt-8 space-y-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-medium text-ink">
                Kelola Karya Terpajang
              </h2>
              <p className="text-sm text-ink-muted">
                Sunting plakat, pindahkan foto ke ruang lain, tandai karya pilihan, atau hapus berkas.
              </p>
            </div>
            <div className="w-full sm:w-64">
              <label htmlFor="manage-wing-filter" className="block text-xs font-medium text-ink">
                Saring menurut ruang
              </label>
              <select
                id="manage-wing-filter"
                value={manageWingFilter}
                onChange={(e) => setManageWingFilter(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-surface px-3 text-sm text-ink"
              >
                <option value="all">Semua ruang ({artworks.length})</option>
                {wings.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title} ({artworks.filter((a) => a.wingId === w.id).length})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {managedArtworks.length === 0 ? (
            <StateNotice
              kind="empty"
              title="Belum ada karya di pilihan ruang ini"
              description="Unggah foto baru melalui tab Unggah Karya atau pilih ruang lain."
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab("unggah")}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
                >
                  Unggah Foto Sekarang
                </button>
              }
            />
          ) : (
            <ul className="space-y-4">
              {managedArtworks.map((art) => {
                const wing = wings.find((w) => w.id === art.wingId);
                const isEditing = editingArtId === art.id && editArtForm;

                return (
                  <li
                    key={art.id}
                    className="rounded-[2px] border border-hairline bg-surface p-4 sm:p-5"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor={`edit-art-title-${art.id}`} className="block text-xs font-medium text-ink">
                              Judul Karya
                            </label>
                            <input
                              id={`edit-art-title-${art.id}`}
                              type="text"
                              value={editArtForm.title}
                              onChange={(e) =>
                                setEditArtForm({ ...editArtForm, title: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-art-wing-${art.id}`} className="block text-xs font-medium text-ink">
                              Pindah ke Ruang
                            </label>
                            <select
                              id={`edit-art-wing-${art.id}`}
                              value={editArtForm.wingId}
                              onChange={(e) =>
                                setEditArtForm({ ...editArtForm, wingId: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            >
                              {wings.map((w) => (
                                <option key={w.id} value={w.id}>
                                  {w.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor={`edit-art-loc-${art.id}`} className="block text-xs font-medium text-ink">
                              Lokasi
                            </label>
                            <input
                              id={`edit-art-loc-${art.id}`}
                              type="text"
                              value={editArtForm.location}
                              onChange={(e) =>
                                setEditArtForm({ ...editArtForm, location: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-art-date-${art.id}`} className="block text-xs font-medium text-ink">
                              Tanggal Jepret
                            </label>
                            <input
                              id={`edit-art-date-${art.id}`}
                              type="date"
                              value={editArtForm.capturedAt}
                              onChange={(e) =>
                                setEditArtForm({ ...editArtForm, capturedAt: e.target.value })
                              }
                              className="mt-1 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor={`edit-art-cap-${art.id}`} className="block text-xs font-medium text-ink">
                            Cerita Plakat
                          </label>
                          <textarea
                            id={`edit-art-cap-${art.id}`}
                            rows={2}
                            value={editArtForm.caption}
                            onChange={(e) =>
                              setEditArtForm({ ...editArtForm, caption: e.target.value })
                            }
                            className="mt-1 w-full rounded-[4px] border border-edge bg-wall p-2.5 text-sm text-ink"
                          />
                        </div>

                        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm text-ink">
                          <input
                            type="checkbox"
                            checked={editArtForm.isFeatured}
                            onChange={(e) =>
                              setEditArtForm({ ...editArtForm, isFeatured: e.target.checked })
                            }
                            className="h-4 w-4 accent-[var(--accent)]"
                          />
                          <span>Tandai sebagai Karya Pilihan di Lobi</span>
                        </label>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void saveEditArtwork(art.id)}
                            className="min-h-[44px] rounded-[4px] bg-accent px-4 text-xs font-medium text-accent-ink"
                          >
                            Simpan Plakat
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingArtId(null);
                              setEditArtForm(null);
                            }}
                            className="min-h-[44px] rounded-[4px] border border-edge px-4 text-xs font-medium text-ink"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 shrink-0 border border-hairline bg-wall p-1">
                            <div
                              className="overflow-hidden bg-muted"
                              style={{ aspectRatio: "4 / 3" }}
                            >
                              <img
                                src={art.imageUrl}
                                alt={art.title}
                                width={art.width}
                                height={art.height}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>

                          <div className="min-w-0">
                            <p className="font-mono-catalog text-xs text-ink-muted">
                              {art.catalogCode} · {wing?.title ?? "Tanpa ruang"}
                            </p>
                            <h3 className="truncate font-display text-xl font-medium text-ink">
                              {art.title}
                            </h3>
                            <p className="font-mono-catalog text-xs text-ink-muted">
                              {art.width} x {art.height} px
                              {art.location ? ` · ${art.location}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={art.isFeatured}
                            aria-label={
                              art.isFeatured
                                ? `Lepas ${art.title} dari Karya Pilihan`
                                : `Tandai ${art.title} sebagai Karya Pilihan`
                            }
                            onClick={() =>
                              void updateArtwork(art.id, { isFeatured: !art.isFeatured })
                            }
                            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3 text-xs font-medium transition-colors ${
                              art.isFeatured
                                ? "border-accent bg-accent text-accent-ink"
                                : "border-edge bg-wall text-ink hover:bg-muted"
                            }`}
                          >
                            <IconBookmark filled={art.isFeatured} className="h-3.5 w-3.5" />
                            <span>Pilihan</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditArtwork(art)}
                            aria-label={`Sunting plakat ${art.title}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
                          >
                            <IconEdit className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void downloadArtwork(art)}
                            aria-label={`Unduh ${art.title}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
                          >
                            <IconDownload className="h-4 w-4" />
                          </button>

                          {confirmDeleteArtId === art.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteArtwork(art.id);
                                  setConfirmDeleteArtId(null);
                                  setFeedback({
                                    kind: "ok",
                                    text: `Karya "${art.title}" telah dihapus dari arsip.`,
                                  });
                                }}
                                className="min-h-[44px] rounded-[4px] bg-danger px-3 text-xs font-medium text-white"
                              >
                                Hapus Permanen
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteArtId(null)}
                                className="min-h-[44px] rounded-[4px] border border-edge px-3 text-xs text-ink"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteArtId(art.id)}
                              aria-label={`Hapus karya ${art.title}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-danger hover:bg-[var(--danger-bg)]"
                            >
                              <IconTrash className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
