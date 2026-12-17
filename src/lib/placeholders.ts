import type { Artwork, ExhibitionWing } from "./types";

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

// Plat studi arsitektur & cahaya yang jujur (R-23, R-38) sampai pengguna mengunggah foto jepretan asli.
function buildStudyPlate(opts: {
  width: number;
  height: number;
  code: string;
  label: string;
  bg: string;
  shapes: string;
  ink: string;
}): string {
  const { width, height, code, label, bg, shapes, ink } = opts;
  return svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>
  ${shapes}
  <rect x="36" y="36" width="${width - 72}" height="${height - 72}" fill="none" stroke="${ink}" stroke-opacity="0.24" stroke-width="2"/>
  <text x="64" y="${height - 76}" fill="${ink}" fill-opacity="0.72" font-family="monospace" font-size="22" letter-spacing="2">${code} / CONTOH PAJANGAN</text>
  <text x="64" y="${height - 48}" fill="${ink}" fill-opacity="0.52" font-family="sans-serif" font-size="18">${label}</text>
</svg>`);
}

export function createStarterDataset(): {
  wings: ExhibitionWing[];
  artworks: Artwork[];
} {
  const now = new Date().toISOString();

  const wings: ExhibitionWing[] = [
    {
      id: "wing-lanskap",
      slug: "lanskap-dan-cahaya",
      title: "Lanskap & Cahaya",
      subtitle: "Contoh ruang dengan tata letak Dinding Editorial",
      curatorialNote:
        "Ruang contoh untuk foto bentang alam, cahaya pagi, dan garis cakrawala. Ganti atau hapus ruang ini di halaman Kurator setelah kamu mengunggah koleksimu.",
      layoutStyle: "editorial",
      visibility: "public",
      displayOrder: 0,
      createdAt: now,
    },
    {
      id: "wing-jalanan",
      slug: "jalanan-dan-keseharian",
      title: "Jalanan & Keseharian",
      subtitle: "Contoh ruang dengan tata letak Lorong Galeri",
      curatorialNote:
        "Disusun memanjang layaknya lorong pameran foto dokumenter. Di layar ponsel, urutan foto otomatis meluruh ke bawah agar nyaman dibaca.",
      layoutStyle: "corridor",
      visibility: "public",
      displayOrder: 1,
      createdAt: now,
    },
    {
      id: "wing-potret",
      slug: "potret-dan-ruang",
      title: "Potret & Ruang",
      subtitle: "Contoh ruang dengan tata letak Lembar Arsip",
      curatorialNote:
        "Menjaga proporsi asli foto vertikal, persegi, dan horizontal tanpa pemotongan paksa, seperti lembar kontak di ruang arsip.",
      layoutStyle: "archival",
      visibility: "public",
      displayOrder: 2,
      createdAt: now,
    },
  ];

  const emptyExif = {
    camera: null,
    lens: null,
    focalLength: null,
    aperture: null,
    shutter: null,
    iso: null,
  };

  const artworks: Artwork[] = [
    {
      id: "art-placeholder-1",
      wingId: "wing-lanskap",
      catalogCode: "PC-01-01",
      title: "Studi Cakrawala Pagi [Contoh Pajangan]",
      caption:
        "Plat placeholder berasio 3:2. Unggah foto lanskap aslimu melalui Ruang Kurator untuk menggantikan contoh ini beserta metadata EXIF kamera.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/horizon-study.svg",
      imageUrl: buildStudyPlate({
        width: 1500,
        height: 1000,
        code: "PC-01-01",
        label: "Rasio 3:2 · Lanskap",
        bg: "#DDD4C4",
        ink: "#2A241E",
        shapes: `
          <rect x="0" y="0" width="1500" height="580" fill="#E8DFD1"/>
          <circle cx="1090" cy="310" r="118" fill="#B65B3A" fill-opacity="0.86"/>
          <path d="M0 590 Q380 490 760 565 T1500 540 L1500 1000 L0 1000 Z" fill="#8C7E6D"/>
          <path d="M0 685 Q450 620 920 695 T1500 660 L1500 1000 L0 1000 Z" fill="#463E36"/>
        `,
      }),
      originalFilename: "studi-cakrawala-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1500,
      height: 1000,
      exif: emptyExif,
      isFeatured: true,
      isPlaceholder: true,
      displayOrder: 0,
      createdAt: now,
    },
    {
      id: "art-placeholder-2",
      wingId: "wing-lanskap",
      catalogCode: "PC-01-02",
      title: "Bayangan Lereng Senja [Contoh Pajangan]",
      caption:
        "Plat placeholder vertikal 4:5 untuk menunjukkan pasangan diptych pada tata letak Dinding Editorial.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/slope-study.svg",
      imageUrl: buildStudyPlate({
        width: 1000,
        height: 1250,
        code: "PC-01-02",
        label: "Rasio 4:5 · Potret",
        bg: "#2D2926",
        ink: "#EAE2D6",
        shapes: `
          <rect x="0" y="0" width="1000" height="520" fill="#453D36"/>
          <polygon points="0,780 420,420 1000,680 1000,1250 0,1250" fill="#1F1C19"/>
          <line x1="120" y1="310" x2="880" y2="310" stroke="#D97B59" stroke-width="4" stroke-opacity="0.7"/>
        `,
      }),
      originalFilename: "bayangan-lereng-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1000,
      height: 1250,
      exif: emptyExif,
      isFeatured: true,
      isPlaceholder: true,
      displayOrder: 1,
      createdAt: now,
    },
    {
      id: "art-placeholder-3",
      wingId: "wing-lanskap",
      catalogCode: "PC-01-03",
      title: "Garis Pesisir Tenang [Contoh Pajangan]",
      caption:
        "Contoh bingkai panorama 16:9 yang menjaga seluruh lebar komposisi tanpa dipotong.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/coast-study.svg",
      imageUrl: buildStudyPlate({
        width: 1600,
        height: 900,
        code: "PC-01-03",
        label: "Rasio 16:9 · Panorama",
        bg: "#C9D0CC",
        ink: "#222926",
        shapes: `
          <rect x="0" y="0" width="1600" height="440" fill="#DFE4E0"/>
          <rect x="0" y="440" width="1600" height="190" fill="#6F807A"/>
          <rect x="0" y="630" width="1600" height="270" fill="#3C4642"/>
          <rect x="260" y="380" width="220" height="60" fill="#2A302E"/>
        `,
      }),
      originalFilename: "garis-pesisir-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1600,
      height: 900,
      exif: emptyExif,
      isFeatured: false,
      isPlaceholder: true,
      displayOrder: 2,
      createdAt: now,
    },
    {
      id: "art-placeholder-4",
      wingId: "wing-jalanan",
      catalogCode: "PC-02-01",
      title: "Persimpangan Sore [Contoh Pajangan]",
      caption:
        "Plat studi geometri sudut jalan untuk memperlihatkan urutan gulir horizontal di Lorong Galeri.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/street-corner.svg",
      imageUrl: buildStudyPlate({
        width: 1440,
        height: 1080,
        code: "PC-02-01",
        label: "Rasio 4:3 · Dokumenter",
        bg: "#34322F",
        ink: "#F0EAE0",
        shapes: `
          <polygon points="0,0 780,0 520,1080 0,1080" fill="#242220"/>
          <rect x="760" y="160" width="460" height="620" fill="#B55839" fill-opacity="0.35"/>
          <line x1="0" y1="780" x2="1440" y2="620" stroke="#EDE6DA" stroke-width="5" stroke-opacity="0.5"/>
          <line x1="0" y1="860" x2="1440" y2="730" stroke="#EDE6DA" stroke-width="2" stroke-opacity="0.35"/>
        `,
      }),
      originalFilename: "persimpangan-sore-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1440,
      height: 1080,
      exif: emptyExif,
      isFeatured: true,
      isPlaceholder: true,
      displayOrder: 0,
      createdAt: now,
    },
    {
      id: "art-placeholder-5",
      wingId: "wing-jalanan",
      catalogCode: "PC-02-02",
      title: "Jendela Stasiun [Contoh Pajangan]",
      caption:
        "Plat placeholder bingkai persegi 1:1 dalam urutan ruang Jalanan & Keseharian.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/station-window.svg",
      imageUrl: buildStudyPlate({
        width: 1200,
        height: 1200,
        code: "PC-02-02",
        label: "Rasio 1:1 · Persegi",
        bg: "#E4DDD1",
        ink: "#24211E",
        shapes: `
          <rect x="210" y="180" width="350" height="640" fill="#2B2724"/>
          <rect x="610" y="180" width="350" height="640" fill="#504A44"/>
          <rect x="210" y="860" width="750" height="40" fill="#9E3E22"/>
        `,
      }),
      originalFilename: "jendela-stasiun-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1200,
      height: 1200,
      exif: emptyExif,
      isFeatured: false,
      isPlaceholder: true,
      displayOrder: 1,
      createdAt: now,
    },
    {
      id: "art-placeholder-6",
      wingId: "wing-potret",
      catalogCode: "PC-03-01",
      title: "Cahaya Jendela Utara [Contoh Pajangan]",
      caption:
        "Plat studi bidang cahaya vertikal 2:3 untuk tata letak Lembar Arsip.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/north-light.svg",
      imageUrl: buildStudyPlate({
        width: 1000,
        height: 1500,
        code: "PC-03-01",
        label: "Rasio 2:3 · Vertikal",
        bg: "#D8CFC1",
        ink: "#231F1C",
        shapes: `
          <polygon points="180,140 820,260 820,1220 180,1080" fill="#F4EEE3"/>
          <circle cx="490" cy="610" r="145" fill="#413A34"/>
          <rect x="330" y="790" width="320" height="290" fill="#6F655B"/>
        `,
      }),
      originalFilename: "cahaya-jendela-utara-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1000,
      height: 1500,
      exif: emptyExif,
      isFeatured: true,
      isPlaceholder: true,
      displayOrder: 0,
      createdAt: now,
    },
    {
      id: "art-placeholder-7",
      wingId: "wing-potret",
      catalogCode: "PC-03-02",
      title: "Sudut Ruang Baca [Contoh Pajangan]",
      caption:
        "Plat studi interior 3:2. Klik bingkai ini untuk mencoba mode Lightbox, navigasi papan ketik, dan tombol unduh.",
      location: "Contoh Lokasi",
      capturedAt: null,
      storagePath: "placeholder/reading-corner.svg",
      imageUrl: buildStudyPlate({
        width: 1500,
        height: 1000,
        code: "PC-03-02",
        label: "Rasio 3:2 · Interior",
        bg: "#403932",
        ink: "#EFE8DC",
        shapes: `
          <rect x="140" y="130" width="520" height="680" fill="#29241F"/>
          <rect x="720" y="130" width="640" height="390" fill="#C7BBA9"/>
          <rect x="720" y="560" width="640" height="250" fill="#8E432A"/>
        `,
      }),
      originalFilename: "sudut-ruang-baca-contoh.svg",
      mimeType: "image/svg+xml",
      fileSizeBytes: 0,
      width: 1500,
      height: 1000,
      exif: emptyExif,
      isFeatured: false,
      isPlaceholder: true,
      displayOrder: 1,
      createdAt: now,
    },
  ];

  return { wings, artworks };
}
