# PRD & Fullstack Development Plan: Tempel.in
**Web Interactive Keepsake, Digital Scrapbooking, & Junk Journal**

* **Versi Dokumen:** 1.0 (MVP Blueprint)
* **Nama Proyek:** Tempel.in (nama sementara)
* **Target Peluncuran:** MVP v1 (4 Minggu / 4 Sprint)
* **Tech Stack Utama:** Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, Supabase (PostgreSQL, Auth, Storage), Vercel

---

## 1. Ringkasan Eksekutif & Visi Produk

### 1.1 Latar Belakang & Masalah
Di tengah banjir konten visual hasil AI yang terasa licin dan seragam, pengguna mencari medium digital yang lebih personal, hangat, dan terasa "buatan manusia" (*whimsy*, *junk journal*, *craft paper*, dan *keepsake*). Membuat *scrapbook* fisik membutuhkan biaya bahan, waktu lama, dan sulit dibagikan ke banyak orang (terutama teman jarak jauh atau anggota komunitas). Di sisi lain, aplikasi desain umum seperti Canva terlalu kaku untuk pengalaman membaca yang interaktif dan emosional.

### 1.2 Solusi
**Tempel.in** adalah platform web kanvas interaktif untuk membuat arsip kenangan digital bergaya tempelan kertas (*scrapbook* & *junk journal*) yang bisa dibagikan lewat satu tautan. Penerima tautan tidak hanya melihat gambar statis, tetapi bisa membalik foto untuk membaca pesan tersembunyi, memutar catatan suara (*voice note*), dan membuka amplop digital.

### 1.3 Target Pengguna Utama (MVP)
1. **Personal / Gen Z & Milenial:** Membuat kado ulang tahun digital, *anniversary wrapped*, atau surat digital untuk pasangan dan sahabat.
2. **Komunitas, Kelas, & Panitia Acara:** Mengumpulkan kenangan bersama lewat tautan kontributor untuk buku kenangan kelas, perpisahan rekan kerja, atau rekap acara.

### 1.4 Diferensiasi Produk
* **Taktil & Anti-Generik:** Fokus pada tekstur kertas, bayangan lembut (*drop shadow*), selotip (*washi tape*), dan animasi fisik (membalik foto, membuka amplop).
* **Multisensori:** Mendukung rekaman suara langsung dari browser.
* **Kolaborasi Ringan:** Kontributor tidak wajib mendaftar akun untuk ikut menempelkan 1 foto dan ucapan di kanvas bersama.

---

## 2. Ruang Lingkup Fitur (Scope & Prioritas)

### 2.1 MVP (P0 — Wajib Ada di Rilis Pertama)
* **Autentikasi Pengguna:** Login/Register via Google OAuth & Magic Link (Supabase Auth) untuk *Creator*.
* **Template Siap Pakai (3 Kategori Awal):**
  1. *Birthday Keepsake* (Kado Ulang Tahun)
  2. *Friendship / Couple Wrapped* (Rekap Momen)
  3. *Community / Class Scrapbook* (Buku Kenangan Bersama)
* **Editor Kanvas Interaktif (Creator Mode):**
  * Pemilihan tekstur latar belakang halaman (Kertas Kraft, Kertas Bergaris, Linen, Grid Vintage).
  * Manajemen multi-halaman (maksimal 3 halaman untuk akun Gratis).
  * Elemen kanvas yang bisa digeser (*drag*), diputar (*rotate*), diubah ukuran (*resize*), dan diatur urutan tumpukannya (*z-index*):
    * **Foto Polaroid (*Flip Card*):** Sisi depan foto + bingkai, sisi belakang catatan teks & tanggal.
    * **Catatan Suara (*Voice Note*):** Rekam langsung via browser atau unggah audio pendek (maks. 60 detik), tampil sebagai ikon kaset/piringan hitam.
    * **Stiker & Washi Tape:** Aset PNG/SVG transparan siap tempel.
    * **Teks Tulisan Tangan:** Pilihan font bergaya *handwriting* dan *typewriter* dengan opsi latar sobekan kertas.
    * **Amplop Interaktif:** Klik untuk membuka surat singkat di dalamnya.
  * *Undo / Redo* dan *Auto-save* berkala.
* **Kolaborasi Multi-Kontributor:**
  * *Creator* dapat mengaktifkan tautan kontributor (`/contribute/[token]`).
  * Kontributor (tanpa perlu login) bisa mengisi nama, mengunggah 1 foto, menulis pesan singkat, dan merekam 1 *voice note* yang otomatis masuk ke kanvas (atau masuk antrean persetujuan *Creator*).
* **Mode Penerima (Viewer Mode — `/k/[slug]`):**
  * Tampilan bersih tanpa alat edit, optimal di layar HP (*mobile-first*).
  * Navigasi pindah halaman dengan animasi transisi lembut.
  * Interaksi klik pada elemen (balik foto, putar audio, buka amplop).
  * Proteksi opsional menggunakan **PIN 4–6 digit**.
  * Tombol CTA halus di bagian bawah: *"Buat kenanganmu sendiri di Tempel.in"* (mesin pertumbuhan viral).
* **Fondasi Freemium (Entitlement):**
  * Skema batas kuota Free vs Pro (jumlah halaman, watermark kecil di pojok halaman untuk Free, akses paket stiker).

### 2.2 Fase Berikutnya (P1 — Monetisasi & Retensi)
* Integrasi *payment gateway* lokal (Midtrans / Mayar) untuk pembelian sekali bayar (*micro-transaction* paket stiker/tema & hapus watermark) serta langganan Pro.
* Kustomisasi *slug* tautan & dukungan *custom domain*.
* Fitur ekspor halaman ke PDF resolusi tinggi (siap cetak).
* Upload stiker/font kustom oleh pengguna Pro.

### 2.3 Visi Jangka Panjang (P2 — Ekosistem)
* Layanan cetak fisik (*Print-on-Demand*) menjadi *photobook* atau kartu pos bermitra dengan percetakan lokal.
* *Marketplace* paket stiker & tema dari ilustrator lokal (bagi hasil).
* *Real-time multiplayer editing* (edit kanvas bersamaan secara langsung).

---

## 3. Alur Pengguna (User Flows)

### 3.1 Alur Pembuat (Creator Flow)
1. Pengguna masuk ke landing page → klik **"Buat Keepsake"**.
2. Login cepat (Google / Email) → diarahkan ke Dashboard.
3. Klik **"Buat Baru"** → pilih Template (*Birthday*, *Wrapped*, *Community*, atau *Kanvas Kosong*).
4. Masuk ke Editor (`/editor/[id]`): atur latar kertas, tambahkan foto/stiker/teks/*voice note*, atur posisi & rotasi.
5. (Opsional) Buka menu **Kolaborasi** → salin tautan kontributor dan bagikan ke grup WhatsApp.
6. Buka menu **Publikasikan** → atur judul, *slug* unik, dan PIN privasi (opsional) → klik **Publish**.
7. Salin tautan publik (`/k/[slug]`) untuk dikirim ke penerima.

### 3.2 Alur Kontributor (Contributor Flow)
1. Kontributor membuka tautan `/contribute/[token]` dari HP.
2. Melihat judul proyek dan instruksi singkat dari *Creator*.
3. Mengisi form sederhana: Nama, unggah 1 foto, pesan di balik foto, pilih 1 stiker pemanis, dan opsional rekam *voice note* (maks. 30 detik).
4. Klik **"Tempel ke Kanvas"** → data tersimpan dan otomatis ditempatkan di area kanvas yang tersedia (atau menunggu persetujuan *Creator*).

### 3.3 Alur Penerima (Viewer Flow)
1. Penerima membuka tautan `/k/[slug]`.
2. Jika dikunci PIN, muncul layar amplop terkunci untuk memasukkan PIN.
3. Halaman pertama terbuka dengan animasi halus.
4. Penerima mengetuk foto untuk membaliknya, menekan ikon kaset untuk mendengar ucapan suara, dan menggeser (*swipe*) untuk berpindah halaman.

---

## 4. Arsitektur Teknis & Strategi Kanvas

### 4.1 Tech Stack
| Lapisan | Teknologi | Alasan Pemilihan |
|---|---|---|
| **Framework** | Next.js 15+ (App Router) + TypeScript | SSR/SEO kuat untuk halaman publik `/k/[slug]` & *OpenGraph preview* WhatsApp/IG |
| **Styling & Animasi** | Tailwind CSS + Framer Motion | Cepat untuk UI, animasi *flip card*, buka amplop, dan transisi halaman sangat mulus |
| **State Kanvas** | Zustand + Zundo (Undo/Redo) | Ringan dan performa tinggi untuk pembaruan koordinat *drag-and-drop* |
| **Interaksi Kanvas** | Pointer Events / `@use-gesture/react` | Lebih ringan & tajam untuk teks/DOM/audio dibanding `<canvas>` murni di perangkat mobile |
| **Database & ORM** | PostgreSQL (Supabase) + Prisma ORM | Relasional kuat + dukungan tipe data `Json` untuk properti fleksibel elemen kanvas |
| **Auth & Storage** | Supabase Auth & Supabase Storage | Terintegrasi dalam satu platform, *free tier* cukup besar untuk MVP |
| **Hosting** | Vercel | Deploy instan, dukungan Edge/Image Optimization |

### 4.2 Strategi Responsivitas Kanvas (Kritis)
Agar tata letak kanvas yang dibuat di laptop tidak berantakan saat dibuka di layar HP:
* Kanvas menggunakan **rasio aspek tetap (*virtual canvas*)**, misalnya rasio potret `9:16` (ideal untuk dibaca di HP seperti Instagram Stories) atau `4:5` (rasio buku catatan).
* Seluruh posisi (`x`, `y`) dan ukuran (`width`, `height`) elemen disimpan dalam **persentase (`0` hingga `100`)** relatif terhadap dimensi kanvas virtual, bukan piksel absolut (`px`).
* Ukuran font teks dihitung menggunakan unit relatif terhadap lebar kontainer kanvas (*container queries* `cqw`).

### 4.3 Optimasi Media (Gambar & Audio)
* **Gambar:** Sebelum diunggah ke Supabase Storage, gambar dikompresi di sisi klien (*browser*) menggunakan `browser-image-compression` menjadi format WebP (lebar maks. 1200px, ukuran target < 300KB).
* **Audio (*Voice Note*):** Direkam menggunakan `MediaRecorder` API ke format ringan (`audio/webm;codecs=opus` atau fallback `audio/mp4` untuk Safari iOS) dengan batas durasi 60 detik (target ukuran < 500KB).

---

## 5. Skema Database (Prisma Schema)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum PlanTier {
  FREE
  PRO
}

enum ElementType {
  PHOTO_FLIP
  STICKER
  WASHI_TAPE
  TEXT_NOTE
  VOICE_NOTE
  ENVELOPE
}

model User {
  id           String            @id @default(uuid()) // Sinkron dengan Supabase Auth UID
  email        String            @unique
  name         String?
  avatarUrl    String?
  plan         PlanTier          @default(FREE)
  keepsakes    Keepsake[]
  entitlements UserEntitlement[]
  createdAt    DateTime          @default(now())
  updatedAt    DateTime          @updatedAt
}

model Keepsake {
  id                  String              @id @default(cuid())
  userId              String
  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  title               String
  slug                String              @unique
  description         String?
  aspectRatio         String              @default("9:16") // "9:16" atau "4:5"
  isPublished         Boolean             @default(false)
  pinHash             String?             // Bcrypt hash jika dikunci PIN
  hideWatermark       Boolean             @default(false)
  allowContribution   Boolean             @default(false)
  requireApproval     Boolean             @default(true)
  viewCount           Int                 @default(0)
  pages               Page[]
  contributorInvites  ContributorInvite[]
  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  @@index([userId])
  @@index([slug])
}

model Page {
  id            String          @id @default(cuid())
  keepsakeId    String
  keepsake      Keepsake        @relation(fields: [keepsakeId], references: [id], onDelete: Cascade)
  order         Int             // Urutan halaman: 0, 1, 2...
  backgroundId  String          @default("kraft-paper") // ID tekstur latar
  backgroundHex String?         // Warna solid opsional
  elements      CanvasElement[]
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  @@index([keepsakeId])
}

model CanvasElement {
  id            String      @id @default(cuid())
  pageId        String
  page          Page        @relation(fields: [pageId], references: [id], onDelete: Cascade)
  type          ElementType
  // Koordinat & dimensi dalam persentase (0 - 100) relatif terhadap kanvas
  x             Float
  y             Float
  width         Float
  height        Float
  rotation      Float       @default(0) // Derajat (-180 s/d 180)
  zIndex        Int         @default(1)
  // Payload spesifik per tipe elemen (lihat spesifikasi JSON di bawah)
  content       Json
  style         Json?
  // Metadata kolaborasi
  contributorName String?
  isApproved    Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  @@index([pageId])
}

model ContributorInvite {
  id          String    @id @default(cuid())
  keepsakeId  String
  keepsake    Keepsake  @relation(fields: [keepsakeId], references: [id], onDelete: Cascade)
  token       String    @unique
  maxEntries  Int       @default(30)
  usedEntries Int       @default(0)
  expiresAt   DateTime?
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
}

model AssetPack {
  id          String            @id @default(cuid())
  slug        String            @unique // misal: "basic-craft", "retro-90s"
  name        String
  isPremium   Boolean           @default(false)
  priceIdr    Int               @default(0)
  assets      Json              // Array daftar stiker/tape/background dalam pack
  entitlements UserEntitlement[]
  createdAt   DateTime          @default(now())
}

model UserEntitlement {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  assetPackId String
  assetPack   AssetPack @relation(fields: [assetPackId], references: [id])
  purchasedAt DateTime  @default(now())

  @@unique([userId, assetPackId])
}
```

### Spesifikasi Struktur JSON `CanvasElement.content`
* **`PHOTO_FLIP`:**
  ```json
  {
    "imageUrl": "https://.../photo.webp",
    "frameStyle": "polaroid-white",
    "captionFront": "Bali, 2026",
    "backMessage": "Terima kasih sudah selalu ada di momen penting ini!",
    "backDate": "10 Des 2026"
  }
  ```
* **`VOICE_NOTE`:**
  ```json
  {
    "audioUrl": "https://.../voice.webm",
    "durationSec": 24,
    "label": "Pesan dari Rina",
    "visualStyle": "cassette-retro"
  }
  ```
* **`TEXT_NOTE`:**
  ```json
  {
    "text": "Selamat ulang tahun ke-25!",
    "fontFamily": "Caveat",
    "paperStyle": "torn-lined-paper"
  }
  ```
* **`ENVELOPE`:**
  ```json
  {
    "envelopeColor": "#E8D5B7",
    "stampId": "stamp-floral",
    "letterTitle": "Buka saat kamu rindu",
    "letterBody": "Isi surat panjang di sini..."
  }
  ```
* **`STICKER` / `WASHI_TAPE`:**
  ```json
  {
    "assetId": "sticker-flower-01",
    "imageUrl": "/assets/stickers/flower-01.png"
  }
  ```

---

## 6. Struktur Halaman & Desain API

### 6.1 App Router Pages
| Route | Akses | Deskripsi |
|---|---|---|
| `/` | Publik | Landing page interaktif (demo kanvas mini yang bisa langsung diklik pengunjung) |
| `/login` | Publik | Halaman login Google OAuth & Magic Link |
| `/dashboard` | Auth | Daftar *keepsake* milik pengguna, statistik *view*, tombol buat baru |
| `/editor/[id]` | Auth (Owner) | Workspace kanvas interaktif, panel aset, pengaturan kolaborasi & publikasi |
| `/k/[slug]` | Publik / PIN | Halaman akhir yang dibuka penerima (disertai *dynamic OpenGraph metadata*) |
| `/contribute/[token]` | Publik (Token) | Form ringan untuk kontributor menempelkan 1 kenangan ke proyek bersama |

### 6.2 API Endpoints (Next.js Route Handlers)
* **Keepsake & Editor**
  * `GET /api/keepsakes` — Daftar keepsake milik user login.
  * `POST /api/keepsakes` — Buat keepsake baru (dari template atau kosong).
  * `GET /api/keepsakes/[id]` — Ambil detail lengkap keepsake beserta seluruh halaman & elemen.
  * `PATCH /api/keepsakes/[id]` — Update metadata (judul, slug, status publish, PIN, pengaturan kolaborasi).
  * `DELETE /api/keepsakes/[id]` — Hapus keepsake beserta aset medianya.
  * `PUT /api/keepsakes/[id]/pages/[pageId]/elements` — Simpan perubahan batch elemen kanvas (*auto-save*).
* **Media Upload**
  * `POST /api/upload/presign` — Validasi tipe/ukuran file & buat *signed upload URL* ke Supabase Storage.
* **Kolaborasi**
  * `POST /api/keepsakes/[id]/invite` — Buat atau reset tautan kontributor.
  * `GET /api/contribute/[token]` — Validasi token & ambil info dasar keepsake.
  * `POST /api/contribute/[token]` — Kirim entri kontributor (membuat elemen baru di halaman terakhir).
  * `PATCH /api/keepsakes/[id]/elements/[elementId]/approve` — Setujui atau tolak entri kontributor.
* **Publik & Privasi**
  * `GET /api/public/[slug]` — Ambil data keepsake publik (jika terkunci PIN, hanya kembalikan status `requiresPin: true`).
  * `POST /api/public/[slug]/verify-pin` — Verifikasi PIN dan set *HTTP-only cookie* sesi akses untuk slug tersebut.

---

## 7. Keamanan, Privasi, & Batasan Freemium

### 7.1 Keamanan & Privasi
* **Proteksi PIN:** PIN disimpan menggunakan `bcryptjs` hash. Endpoint verifikasi PIN dilengkapi *rate limiting* (maks. 5 percobaan per menit per IP) untuk mencegah *brute-force*.
* **Validasi Upload:** Hanya menerima MIME type gambar (`image/webp`, `image/jpeg`, `image/png`) maks. 2MB dan audio (`audio/webm`, `audio/mp4`, `audio/mpeg`) maks. 2MB.
* **Moderasi Kontributor:** Secara *default*, `requireApproval` aktif (`true`) sehingga kiriman dari tautan kontributor tidak langsung merusak tata letak sebelum disetujui *Creator*.

### 7.2 Matriks Batasan Freemium (MVP)
| Fitur | Tier Gratis (FREE) | Tier Pro (PRO — P1) |
|---|---|---|
| Jumlah Keepsake Aktif | Maks. 3 proyek | Tak terbatas |
| Halaman per Keepsake | Maks. 3 halaman | Maks. 20 halaman |
| Voice Note per Keepsake | Maks. 2 audio (30 detik) | Tak terbatas (60 detik) |
| Paket Stiker & Kertas | Paket Dasar (*Basic Craft*) | Semua Paket Premium |
| Watermark di Halaman Publik | Ada (halus di sudut bawah) | Dapat disembunyikan |
| Proteksi PIN | Tersedia | Tersedia |
| Kolaborasi Kontributor | Maks. 15 kontributor/proyek | Maks. 100 kontributor/proyek |

---

## 8. Roadmap Pengembangan MVP (4 Sprint / 4 Minggu)

### Sprint 1 (Minggu 1): Fondasi, Auth, & Data Layer
* Setup repositori Next.js + TypeScript + Tailwind CSS + Prisma + Supabase.
* Implementasi skema database dan migrasi awal.
* Integrasi Supabase Auth (Google + Magic Link) dan halaman `/dashboard`.
* Pembuatan API CRUD dasar untuk `Keepsake` dan `Page`, plus 3 data *seed* template awal.

### Sprint 2 (Minggu 2): Mesin Kanvas Interaktif (Core Editor)
* Bangun komponen kanvas rasio tetap (`9:16`) dengan sistem koordinat persentase.
* Implementasi interaksi *drag*, *resize*, *rotate*, dan *z-index* (desktop & layar sentuh mobile).
* Implementasi elemen: `PHOTO_FLIP`, `TEXT_NOTE`, `STICKER`, `WASHI_TAPE`, dan `ENVELOPE`.
* Integrasi Zustand + Undo/Redo + *Auto-save* ke database.
* Integrasi upload gambar dengan kompresi WebP ke Supabase Storage.

### Sprint 3 (Minggu 3): Voice Note, Mode Penerima, & Privasi
* Implementasi perekam audio browser (`MediaRecorder`) dan pemutar audio bergaya kaset/piringan hitam.
* Bangun halaman publik `/k/[slug]` (*Viewer Mode*) lengkap dengan animasi *flip card*, buka amplop, dan transisi antar halaman.
* Implementasi proteksi PIN dan *dynamic OpenGraph* (`opengraph-image`) agar tautan terlihat menarik saat dibagikan di WhatsApp/Instagram.

### Sprint 4 (Minggu 4): Kolaborasi, Polish Visual, & Peluncuran
* Bangun fitur tautan kontributor (`/contribute/[token]`) dan panel persetujuan di editor.
* Tambahkan sentuhan taktil: kurasi aset awal (kertas kraft, stiker, *washi tape*), efek bayangan kertas, dan *sound effect* klik/kertas opsional.
* Implementasi pengecekan batas kuota *Freemium* di API dan UI.
* Uji coba lintas perangkat (Chrome Android, Safari iOS, Desktop), perbaikan bug, dan deploy ke Vercel.