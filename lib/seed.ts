import type {
  BackgroundId,
  CanvasElement,
  Keepsake,
  TemplateKey,
  WashiTapeContent,
} from "./types";

export const PAPER_PRESETS: Array<{
  id: BackgroundId;
  name: string;
  swatch: string;
  note: string;
}> = [
  {
    id: "kraft-paper",
    name: "Kertas Kraft",
    swatch: "#D6B892",
    note: "Serat cokelat hangat bergaya amplop pos.",
  },
  {
    id: "lined-cream",
    name: "Kertas Bergaris",
    swatch: "#FAF5EB",
    note: "Krem tipis dengan garis tulis dan margin merah pudar.",
  },
  {
    id: "vintage-grid",
    name: "Grid Vintage",
    swatch: "#F6F2E9",
    note: "Kotak 20px untuk menata tempelan lebih rapi.",
  },
  {
    id: "soft-linen",
    name: "Linen Halus",
    swatch: "#EAE6DF",
    note: "Anyaman kain lembut yang netral untuk foto penuh warna.",
  },
];

export const STICKER_CATALOG: Array<{ id: string; label: string }> = [
  { id: "botanical-leaf", label: "Daun Kering" },
  { id: "postage-stamp", label: "Prangko Pos" },
  { id: "wax-seal", label: "Segel Lilin" },
  { id: "paperclip-brass", label: "Klip Kuningan" },
  { id: "ticket-stub", label: "Karcis Kereta" },
  { id: "pressed-daisy", label: "Bunga Tekan" },
];

export const WASHI_CATALOG: Array<{
  id: WashiTapeContent["tapeStyle"];
  label: string;
  color: string;
}> = [
  { id: "terracotta-stripe", label: "Garis Terakota", color: "#C86446" },
  { id: "sage-check", label: "Kotak Sage", color: "#6B8E78" },
  { id: "ochre-kraft", label: "Selotip Okre", color: "#D9A05B" },
  { id: "rose-dots", label: "Bintik Mawar", color: "#C97B84" },
];

export const SAMPLE_PHOTOS = [
  {
    url: "/demo/sanur-coast.svg",
    label: "Senja Pantai Sanur",
    defaultCaption: "Sanur, sore itu",
  },
  {
    url: "/demo/morning-coffee.svg",
    label: "Kopi & Buku Catatan",
    defaultCaption: "Kopi pagi sebelum kuliah",
  },
  {
    url: "/demo/birthday-cake.svg",
    label: "Kue Ulang Tahun",
    defaultCaption: "Lilin ke-25",
  },
  {
    url: "/demo/campus-steps.svg",
    label: "Selasar Kampus",
    defaultCaption: "Sore di selasar",
  },
] as const;

export const TEMPLATE_META: Array<{
  key: TemplateKey;
  title: string;
  subtitle: string;
  previewImage: string;
  sampleSlug: string;
  paper: BackgroundId;
}> = [
  {
    key: "birthday",
    title: "Birthday Keepsake",
    subtitle: "Kado ulang tahun dengan polaroid bolak-balik, amplop surat, dan kunci PIN.",
    previewImage: "/demo/birthday-cake.svg",
    sampleSlug: "untuk-nadia-25",
    paper: "lined-cream",
  },
  {
    key: "wrapped",
    title: "Friendship / Couple Wrapped",
    subtitle: "Rekap perjalanan dan obrolan hangat lengkap dengan kaset catatan suara.",
    previewImage: "/demo/sanur-coast.svg",
    sampleSlug: "senja-di-sanur",
    paper: "kraft-paper",
  },
  {
    key: "community",
    title: "Community / Class Scrapbook",
    subtitle: "Buku kenangan bersama yang menerima tempelan foto dari tautan kontributor.",
    previewImage: "/demo/campus-steps.svg",
    sampleSlug: "kelas-web-2026",
    paper: "vintage-grid",
  },
];

export function getSeedKeepsakes(): Keepsake[] {
  return [
    {
      id: "demo-wrapped",
      title: "Senja di Sanur",
      slug: "senja-di-sanur",
      description: "Contoh keepsake perjalanan sore, kaset suara pendek, dan surat dalam amplop.",
      template: "wrapped",
      aspectRatio: "9:16",
      isPublished: true,
      pinCode: null,
      hideWatermark: false,
      allowContribution: true,
      requireApproval: true,
      viewCount: 0,
      createdAt: "2026-12-01T08:00:00.000Z",
      updatedAt: "2026-12-09T14:20:00.000Z",
      invite: {
        token: "senja-2026",
        maxEntries: 15,
        usedEntries: 0,
        isActive: true,
        promptNote: "Tempelkan 1 momen sore favoritmu beserta catatan pendek di balik foto.",
      },
      pages: [
        {
          id: "p-sanur-1",
          order: 0,
          backgroundId: "kraft-paper",
          elements: [
            {
              id: "el-sanur-tape-1",
              type: "WASHI_TAPE",
              x: 22,
              y: 4,
              width: 34,
              height: 5.5,
              rotation: -6,
              zIndex: 4,
              isApproved: true,
              content: {
                tapeStyle: "sage-check",
                label: "Selotip sage",
              },
            },
            {
              id: "el-sanur-photo-1",
              type: "PHOTO_FLIP",
              x: 11,
              y: 7,
              width: 58,
              height: 41,
              rotation: -3,
              zIndex: 2,
              isApproved: true,
              content: {
                imageUrl: "/demo/sanur-coast.svg",
                frameStyle: "polaroid-white",
                captionFront: "Sanur, 17.40 WITA",
                backMessage:
                  "Angin sore itu pelan sekali. Kita sepakat menyimpan tiket kapal dan tidak buru-buru pulang.",
                backDate: "10 Des 2026",
              },
            },
            {
              id: "el-sanur-sticker-1",
              type: "STICKER",
              x: 70,
              y: 11,
              width: 22,
              height: 15,
              rotation: 12,
              zIndex: 5,
              isApproved: true,
              content: {
                assetId: "postage-stamp",
                label: "Prangko Pos",
              },
            },
            {
              id: "el-sanur-voice-1",
              type: "VOICE_NOTE",
              x: 8,
              y: 53,
              width: 50,
              height: 18,
              rotation: 2,
              zIndex: 3,
              isApproved: true,
              content: {
                audioUrl: "",
                demoPreset: "sanur",
                durationSec: 18,
                label: "Rekaman dermaga",
                visualStyle: "cassette-retro",
              },
            },
            {
              id: "el-sanur-env-1",
              type: "ENVELOPE",
              x: 47,
              y: 72,
              width: 45,
              height: 21,
              rotation: -3,
              zIndex: 4,
              isApproved: true,
              content: {
                envelopeColor: "#E8D5B7",
                stampId: "stamp-wax",
                letterTitle: "Buka saat kangen laut",
                letterBody:
                  "Kalau minggu ini terasa padat, ingat suara ombak kecil di Sanur dan es kopi yang mencair di bangku kayu. Terima kasih sudah menemani jalan jauh tanpa mengeluh.",
              },
            },
            {
              id: "el-sanur-note-1",
              type: "TEXT_NOTE",
              x: 9,
              y: 75,
              width: 34,
              height: 14,
              rotation: 3,
              zIndex: 3,
              isApproved: true,
              content: {
                text: "Bab 1: sore yang pelan",
                fontFamily: "Courier Prime",
                paperStyle: "typewriter-strip",
              },
            },
          ],
        },
        {
          id: "p-sanur-2",
          order: 1,
          backgroundId: "lined-cream",
          elements: [
            {
              id: "el-sanur-photo-2",
              type: "PHOTO_FLIP",
              x: 20,
              y: 12,
              width: 60,
              height: 42,
              rotation: 2,
              zIndex: 2,
              isApproved: true,
              content: {
                imageUrl: "/demo/morning-coffee.svg",
                frameStyle: "polaroid-cream",
                captionFront: "Kedai kopi sudut",
                backMessage: "Dua cangkir tubruk hangat dan daftar rencana akhir tahun di kertas sobekan.",
                backDate: "11 Des 2026",
              },
            },
            {
              id: "el-sanur-note-2",
              type: "TEXT_NOTE",
              x: 13,
              y: 60,
              width: 72,
              height: 22,
              rotation: -1.5,
              zIndex: 3,
              isApproved: true,
              content: {
                text: "Catatan kecil: selalu sisakan satu halaman kosong untuk pulang.",
                fontFamily: "Caveat",
                paperStyle: "torn-lined-paper",
              },
            },
            {
              id: "el-sanur-sticker-2",
              type: "STICKER",
              x: 72,
              y: 52,
              width: 20,
              height: 15,
              rotation: -14,
              zIndex: 4,
              isApproved: true,
              content: {
                assetId: "botanical-leaf",
                label: "Daun Kering",
              },
            },
          ],
        },
      ],
    },
    {
      id: "demo-birthday",
      title: "Untuk Nadia, 25 Tahun",
      slug: "untuk-nadia-25",
      description: "Contoh kado ulang tahun dengan kunci PIN 2512, kartu ucapan, dan amplop surat.",
      template: "birthday",
      aspectRatio: "9:16",
      isPublished: true,
      pinCode: "2512",
      hideWatermark: false,
      allowContribution: true,
      requireApproval: true,
      viewCount: 0,
      createdAt: "2026-12-03T10:00:00.000Z",
      updatedAt: "2026-12-09T16:00:00.000Z",
      invite: {
        token: "ulang-tahun-nadia",
        maxEntries: 15,
        usedEntries: 0,
        isActive: true,
        promptNote: "Tulis doa terbaikmu untuk ulang tahun ke-25 Nadia.",
      },
      pages: [
        {
          id: "p-bday-1",
          order: 0,
          backgroundId: "lined-cream",
          elements: [
            {
              id: "el-bday-tape-1",
              type: "WASHI_TAPE",
              x: 31,
              y: 6,
              width: 36,
              height: 5.5,
              rotation: 3,
              zIndex: 4,
              isApproved: true,
              content: {
                tapeStyle: "terracotta-stripe",
                label: "Selotip terakota",
              },
            },
            {
              id: "el-bday-photo-1",
              type: "PHOTO_FLIP",
              x: 18,
              y: 9,
              width: 62,
              height: 43,
              rotation: 2,
              zIndex: 2,
              isApproved: true,
              content: {
                imageUrl: "/demo/birthday-cake.svg",
                frameStyle: "polaroid-white",
                captionFront: "Selamat 25 tahun",
                backMessage:
                  "Semoga tahun ini penuh pagi yang tenang, tawa yang utuh, dan ruang untuk mencoba hal baru.",
                backDate: "25 Des 2026",
              },
            },
            {
              id: "el-bday-voice-1",
              type: "VOICE_NOTE",
              x: 10,
              y: 56,
              width: 48,
              height: 17,
              rotation: -2,
              zIndex: 3,
              isApproved: true,
              content: {
                audioUrl: "",
                demoPreset: "birthday",
                durationSec: 21,
                label: "Ucapan singkat",
                visualStyle: "vinyl-mini",
              },
            },
            {
              id: "el-bday-env-1",
              type: "ENVELOPE",
              x: 42,
              y: 74,
              width: 48,
              height: 20,
              rotation: 2,
              zIndex: 4,
              isApproved: true,
              content: {
                envelopeColor: "#EFE3CE",
                stampId: "stamp-floral",
                letterTitle: "Surat ulang tahun",
                letterBody:
                  "Selamat bertambah usia. Terima kasih selalu jadi teman yang mendengarkan tanpa menghakimi. Simpan buku kecil ini kapan pun kamu butuh pengingat bahwa banyak orang menyayangimu.",
              },
            },
          ],
        },
      ],
    },
    {
      id: "demo-community",
      title: "Arsip Kelas Web 2026",
      slug: "kelas-web-2026",
      description: "Contoh buku kenangan kelas kolaboratif dengan antrean persetujuan kontributor.",
      template: "community",
      aspectRatio: "9:16",
      isPublished: true,
      pinCode: null,
      hideWatermark: false,
      allowContribution: true,
      requireApproval: true,
      viewCount: 0,
      createdAt: "2026-12-05T09:00:00.000Z",
      updatedAt: "2026-12-10T07:30:00.000Z",
      invite: {
        token: "teman-kelas-2026",
        maxEntries: 15,
        usedEntries: 1,
        isActive: true,
        promptNote: "Unggah satu foto kenangan semester ini dan tulis pesan singkat di balik polaroid.",
      },
      pages: [
        {
          id: "p-class-1",
          order: 0,
          backgroundId: "vintage-grid",
          elements: [
            {
              id: "el-class-note-1",
              type: "TEXT_NOTE",
              x: 10,
              y: 6,
              width: 78,
              height: 13,
              rotation: -1,
              zIndex: 3,
              isApproved: true,
              content: {
                text: "Semester 3: lembur bareng, kopi gelas plastik, dan presentasi terakhir.",
                fontFamily: "Caveat",
                paperStyle: "sticky-note",
                tint: "#F6E7C1",
              },
            },
            {
              id: "el-class-photo-1",
              type: "PHOTO_FLIP",
              x: 14,
              y: 23,
              width: 58,
              height: 41,
              rotation: -2.5,
              zIndex: 2,
              isApproved: true,
              contributorName: "Panitia Kelas",
              content: {
                imageUrl: "/demo/campus-steps.svg",
                frameStyle: "polaroid-white",
                captionFront: "Selasar lab, sore terakhir",
                backMessage: "Terima kasih satu kelas sudah saling bantu debug sampai larut.",
                backDate: "08 Des 2026",
              },
            },
            {
              id: "el-class-voice-1",
              type: "VOICE_NOTE",
              x: 42,
              y: 68,
              width: 50,
              height: 18,
              rotation: 3,
              zIndex: 3,
              isApproved: true,
              content: {
                audioUrl: "",
                demoPreset: "campus",
                durationSec: 15,
                label: "Salam penutup kelas",
                visualStyle: "cassette-retro",
              },
            },
            {
              id: "el-class-pending-1",
              type: "PHOTO_FLIP",
              x: 34,
              y: 36,
              width: 54,
              height: 38,
              rotation: 3,
              zIndex: 6,
              contributorName: "Kontributor Contoh",
              isApproved: false,
              content: {
                imageUrl: "/demo/morning-coffee.svg",
                frameStyle: "polaroid-cream",
                captionFront: "Kopi sebelum demo",
                backMessage: "Contoh kiriman dari tautan kontributor yang menunggu persetujuan di editor.",
                backDate: "10 Des 2026",
              },
            },
          ],
        },
      ],
    },
  ];
}

export function createElementsForTemplate(template: TemplateKey): {
  backgroundId: BackgroundId;
  elements: CanvasElement[];
  defaultTitle: string;
  description: string;
} {
  const uid = () => `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  if (template === "birthday") {
    return {
      defaultTitle: "Kado Ulang Tahun Baru",
      description: "Keepsake ulang tahun siap isi dengan polaroid dan surat amplop.",
      backgroundId: "lined-cream",
      elements: [
        {
          id: uid(),
          type: "WASHI_TAPE",
          x: 30,
          y: 6,
          width: 36,
          height: 5.5,
          rotation: -3,
          zIndex: 4,
          isApproved: true,
          content: { tapeStyle: "terracotta-stripe", label: "Selotip terakota" },
        },
        {
          id: uid(),
          type: "PHOTO_FLIP",
          x: 18,
          y: 9,
          width: 62,
          height: 42,
          rotation: 2,
          zIndex: 2,
          isApproved: true,
          content: {
            imageUrl: "/demo/birthday-cake.svg",
            frameStyle: "polaroid-white",
            captionFront: "Selamat ulang tahun",
            backMessage: "Tulis pesan pribadi di balik polaroid ini lewat tombol Edit Konten.",
            backDate: "10 Des 2026",
          },
        },
        {
          id: uid(),
          type: "ENVELOPE",
          x: 24,
          y: 62,
          width: 52,
          height: 22,
          rotation: -2,
          zIndex: 3,
          isApproved: true,
          content: {
            envelopeColor: "#EFE3CE",
            stampId: "stamp-wax",
            letterTitle: "Buka surat ini",
            letterBody: "Tulis isi surat ulang tahun di panel Edit Konten.",
          },
        },
      ],
    };
  }

  if (template === "wrapped") {
    return {
      defaultTitle: "Rekap Momen Bersama",
      description: "Rekap perjalanan dan catatan suara dalam format jurnal tempel.",
      backgroundId: "kraft-paper",
      elements: [
        {
          id: uid(),
          type: "PHOTO_FLIP",
          x: 12,
          y: 10,
          width: 60,
          height: 41,
          rotation: -3,
          zIndex: 2,
          isApproved: true,
          content: {
            imageUrl: "/demo/sanur-coast.svg",
            frameStyle: "polaroid-white",
            captionFront: "Momen favorit tahun ini",
            backMessage: "Ceritakan kisah singkat di balik foto ini.",
            backDate: "10 Des 2026",
          },
        },
        {
          id: uid(),
          type: "VOICE_NOTE",
          x: 16,
          y: 58,
          width: 56,
          height: 18,
          rotation: 2,
          zIndex: 3,
          isApproved: true,
          content: {
            audioUrl: "",
            demoPreset: "sanur",
            durationSec: 18,
            label: "Catatan suara",
            visualStyle: "cassette-retro",
          },
        },
      ],
    };
  }

  if (template === "community") {
    return {
      defaultTitle: "Buku Kenangan Bersama",
      description: "Kanvas kolaboratif untuk mengumpulkan foto dan ucapan dari teman.",
      backgroundId: "vintage-grid",
      elements: [
        {
          id: uid(),
          type: "TEXT_NOTE",
          x: 12,
          y: 8,
          width: 76,
          height: 14,
          rotation: -1,
          zIndex: 3,
          isApproved: true,
          content: {
            text: "Bagikan tautan kontributor agar teman ikut menempelkan foto di halaman ini.",
            fontFamily: "Caveat",
            paperStyle: "sticky-note",
            tint: "#F6E7C1",
          },
        },
        {
          id: uid(),
          type: "PHOTO_FLIP",
          x: 18,
          y: 28,
          width: 60,
          height: 42,
          rotation: 2,
          zIndex: 2,
          isApproved: true,
          content: {
            imageUrl: "/demo/campus-steps.svg",
            frameStyle: "polaroid-white",
            captionFront: "Foto pembuka",
            backMessage: "Ganti foto ini dengan momen kelompok atau kelasmu.",
            backDate: "10 Des 2026",
          },
        },
      ],
    };
  }

  return {
    defaultTitle: "Kanvas Keepsake Baru",
    description: "Halaman kertas kosong siap ditempel foto, stiker, suara, dan surat.",
    backgroundId: "soft-linen",
    elements: [
      {
        id: uid(),
        type: "TEXT_NOTE",
        x: 14,
        y: 12,
        width: 70,
        height: 14,
        rotation: -1.5,
        zIndex: 2,
        isApproved: true,
        content: {
          text: "Mulai tempel kenanganmu dari panel kiri.",
          fontFamily: "Caveat",
          paperStyle: "torn-lined-paper",
        },
      },
    ],
  };
}
