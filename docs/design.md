# Design System & UI/UX Specification: Tempel.in

**Web Interactive Keepsake, Digital Scrapbooking, & Junk Journal**

* **Versi Dokumen:** 1.0 (MVP Visual & Interaction Spec)
* **Referensi Produk:** `PLAN.md`
* **Pendekatan Desain:** *Tactile Paper-Craft*, *Warm Nostalgia*, *Mobile-First Viewer*, *Anti-AI Generic*

---

## 1. Filosofi Desain & Arah Estetika

Berbeda dari aplikasi produktivitas modern yang serba putih steril dan simetris, **Tempel.in** dirancang seperti **meja kerja kerajinan (*craft desk*) yang hangat dan personal**.

### Prinsip Utama:
1. **Taktil & Berlapis (*Tactile Depth*):** Setiap elemen di kanvas harus terasa memiliki ketebalan fisik—menggunakan bayangan kertas berlapis (*contact shadow* + *ambient shadow*), tekstur serat kertas tipis, dan efek translusensi pada *washi tape*.
2. **Ketidaksempurnaan yang Disengaja (*Intentional Imperfection*):** Sudut rotasi sedikit miring (`-3deg` hingga `+4deg`), tepi sobekan kertas (*torn edges*), dan font tulisan tangan memberi kesan buatan manusia.
3. **UI yang Menyingkir (*Quiet Chrome*):** Antarmuka editor (*toolbar*, panel properti) harus bersih, netral, dan tidak bersaing secara visual dengan karya pengguna di kanvas.
4. **Fokus Emosi di Mode Penerima:** Saat membuka tautan `/k/[slug]`, seluruh elemen navigasi diminimalkan agar penerima merasa sedang memegang buku kenangan sungguhan.

---

## 2. Sistem Warna (Color Palette)

Palet warna dibagi menjadi dua peran: **UI Chrome** (antarmuka aplikasi) dan **Canvas Surface** (latar belakang kertas & elemen).

### 2.1 UI Chrome (Workspace & Dashboard)
| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `--bg-desk` | `#F4EFE6` | Latar belakang utama *workspace* editor & dashboard (krem hangat) |
| `--bg-surface` | `#FDFBF7` | Permukaan kartu, modal, *floating toolbar*, dan input |
| `--bg-surface-muted` | `#EAE2D6` | Hover state, tab tidak aktif, divider lembut |
| `--ink-primary` | `#2C2621` | Teks utama, ikon aktif (cokelat arang, bukan hitam murni `#000`) |
| `--ink-secondary` | `#6E6259` | Teks sekunder, label, placeholder |
| `--border-subtle` | `#DFD6C7` | Garis tepi kartu dan panel |

### 2.2 Warna Aksen & Semantik
| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `--accent-terracotta` | `#C86446` | Tombol aksi utama (*Publish*, *Buat Baru*), indikator aktif |
| `--accent-sage` | `#6B8E78` | Status sukses, persetujuan kontributor, badge *Published* |
| `--accent-ochre` | `#D9A05B` | Badge fitur Pro / Premium, sorotan *highlight* |
| `--accent-rose` | `#C97B84` | Status hapus / peringatan lembut (*destructive*) |

### 2.3 Preset Latar Kanvas (MVP Backgrounds)
1. **Kraft Paper (`kraft-paper`):** `#D6B892` + *overlay* tekstur serat kertas (opacity 15%).
2. **Warm Cream Lined (`lined-cream`):** `#FAF5EB` + garis horizontal `#D9CFC1` tiap 28px + garis margin kiri merah pudar `#E4B4B4`.
3. **Vintage Grid (`vintage-grid`):** `#F6F2E9` + pola kotak-kotak halus `#DFD8C8` 20x20px.
4. **Soft Linen (`soft-linen`):** `#EAE6DF` + pola anyaman kain halus.

---

## 3. Tipografi (Typography)

Menggunakan kombinasi 3 keluarga font (dimuat via `next/font/google`) untuk membedakan antarmuka aplikasi dan isi kenangan di kanvas.

### 3.1 Font Antarmuka (UI Chrome)
* **Heading / Display:** `Fraunces` (Variable Serif, soft axis) — memberi kesan hangat, editorial, dan *whimsical* pada judul halaman & landing page.
* **Body / Controls:** `Plus Jakarta Sans` — sangat terbaca di ukuran kecil untuk tombol, label editor, dan dashboard.

### 3.2 Font Kanvas (Canvas Elements)
* **Tulisan Tangan Santai:** `Caveat` (untuk catatan di balik polaroid & *sticky note*).
* **Tulisan Tangan Rapi / Surat:** `Reenie Beanie` atau `Homemade Apple` (untuk surat dalam amplop).
* **Mesin Tik Vintage:** `Courier Prime` (untuk tanggal, stempel waktu, dan label kaset *voice note*).

### 3.3 Skala Tipografi UI
* **H1 (Hero / Judul Keepsake):** `32px` / `2rem` (Mobile `24px`), `Fraunces`, SemiBold.
* **H2 (Section Title):** `20px` / `1.25rem`, `Fraunces`, Medium.
* **Body:** `15px` / `0.9375rem`, `Plus Jakarta Sans`, Regular, line-height `1.6`.
* **Caption / Label Toolbar:** `12px` / `0.75rem`, `Plus Jakarta Sans`, Medium.

---

## 4. Tekstur, Elevasi, & Efek Taktil

Kunci dari estetika *junk journal* di web adalah simulasi fisika kertas menggunakan CSS:

### 4.1 Elevasi Bayangan Kertas
* **Flat Sticker (`shadow-sticker`):**
  `filter: drop-shadow(0 2px 3px rgba(44, 38, 33, 0.14));`
  *(Menggunakan `drop-shadow` bukan `box-shadow` agar bayangan mengikuti bentuk PNG/SVG transparan).*
* **Polaroid / Card (`shadow-paper`):**
  `box-shadow: 0 1px 2px rgba(44, 38, 33, 0.12), 0 6px 16px -4px rgba(44, 38, 33, 0.14);`
* **Lifted / Dragging State (`shadow-lifted`):**
  Saat elemen sedang ditarik (*drag*) di editor, skala naik ke `1.03` dengan bayangan lebih dalam:
  `box-shadow: 0 16px 32px -8px rgba(44, 38, 33, 0.22);`

### 4.2 Efek Washi Tape
* Menggunakan `opacity: 0.88` dan `mix-blend-mode: multiply` agar tekstur kertas di bawah selotip tetap sedikit terlihat menembus.
* Ujung kiri dan kanan *washi tape* menggunakan *SVG mask* bergerigi halus seperti sobekan tangan.

### 4.3 Paper Grain Overlay
* Seluruh kanvas dilapisi `pointer-events: none` SVG *fractalNoise* dengan `opacity: 0.04` agar warna solid terasa seperti permukaan kertas matte.

---

## 5. Spesifikasi Komponen Kanvas Interaktif

### 5.1 Foto Polaroid (`PHOTO_FLIP`)
* **Sisi Depan:** Bingkai kertas putih hangat (`#FCFBF8`), padding atas/kiri/kanan `8%`, padding bawah `22%` untuk tulisan tangan *caption*.
* **Indikator Interaksi (Viewer Mode):** Ikon kecil melengkung (*flip icon*) yang berdenyut halus di sudut kanan bawah foto pertama sebagai petunjuk bahwa foto bisa diketuk.
* **Sisi Belakang:** Tekstur kertas agak krem (`#F5EFE6`), menampilkan `backMessage` (font `Caveat`), `backDate` (font `Courier Prime`), dan nama kontributor (jika berasal dari kolaborasi).
* **Animasi:** CSS 3D `rotateY(180deg)` dengan `perspective: 1000px` dan pegas lembut.

### 5.2 Catatan Suara (`VOICE_NOTE`)
* **Visual:** Berbentuk ilustrasi kaset mini retro atau piringan hitam (*vinyl*) dengan stiker label nama pengirim.
* **State Idle:** Tombol Play bulat di tengah + durasi (misal `0:24`).
* **State Playing:** Roda kaset / piringan berputar perlahan, muncul garis gelombang suara (*waveform*) minimalis yang bergerak mengikuti audio.

### 5.3 Amplop Interaktif (`ENVELOPE`)
* **State Tertutup:** Amplop kertas lipat dengan segel lilin (*wax seal*) atau prangko kecil + judul singkat (*"Buka saat kamu rindu"*).
* **State Terbuka (Klik):** Tutup amplop terbuka ke atas, lalu lembaran surat keluar melayang menjadi *overlay modal* di tengah layar agar nyaman dibaca di HP.

### 5.4 Catatan Teks (`TEXT_NOTE`)
* Pilihan gaya: *Torn Lined Paper* (sobekan kertas bergaris), *Sticky Note* (kertas tempel persegi), atau *Typewriter Strip* (potongan kertas tipis satu baris seperti label Dymo).

---

## 6. Tata Letak & Wireframe Layar Utama

### 6.1 Editor Workspace (`/editor/[id]`)
* **Desktop Layout (3 Bagian):**
  * **Top Bar (56px):** Tombol Kembali, Judul Keepsake (editable), Indikator *Auto-save*, Undo/Redo, tombol **Kolaborasi**, tombol **Preview**, dan tombol utama **Publish**.
  * **Left Panel (280px):** Tab aset (*Template*, *Kertas*, *Foto*, *Stiker & Tape*, *Teks*, *Suara*, *Amplop*) dengan pencarian cepat.
  * **Center Stage (Fluid):** Meja kerja (`--bg-desk`) dengan Kanvas Virtual (`9:16`) di tengah, ditambah *Page Switcher* (thumbnail halaman 1, 2, 3) di bagian bawah.
  * **Floating Context Bar:** Muncul otomatis di dekat elemen yang dipilih untuk aksi cepat: *Bring Forward/Backward*, *Duplicate*, *Edit Konten*, *Delete*.
* **Mobile Editor Layout:**
  * Kanvas memenuhi 80% layar di tengah.
  * Panel aset berubah menjadi *Bottom Sheet* (laci geser dari bawah) agar area sentuh kanvas tetap lega.

### 6.2 Mode Penerima (`/k/[slug]`)
* **Mobile-First Fullscreen:** Kanvas `9:16` menyesuaikan tinggi layar (*fit-to-screen*) dengan latar luar berwarna gelap hangat (`#1F1B18`) agar fokus penuh pada halaman kertas.
* **Navigasi Halaman:** *Swipe* kiri/kanan atau ketuk indikator titik (*dot pagination*) di bagian bawah.
* **Header Minimalis:** Hanya tombol mute/unmute efek suara kertas & tombol *Share*.
* **Watermark (Tier Free):** Teks kecil semi-transparan di sudut bawah: *"Dibuat di Tempel.in"*, yang bisa diklik menuju landing page.

### 6.3 Layar Kunci PIN (`/k/[slug]` — Locked State)
* Alih-alih form login kaku, layar menampilkan **ilustrasi amplop tersegel** di atas meja kayu/krem.
* Judul keepsake tertulis di bagian depan amplop.
* Di bawahnya terdapat 4–6 kotak input PIN bergaya prangko/kotak stempel + *numpad* besar yang ramah jempol di HP.

### 6.4 Form Kontributor (`/contribute/[token]`)
* Tampilan satu kolom (*single-column card*) menyerupai kartu pos yang siap diisi.
* Langkah berurutan yang tidak mengintimidasi:
  1. Nama panggilanmu
  2. Pilih 1 foto kenangan (langsung tampil pratinjau polaroid)
  3. Tulis pesan di balik foto
  4. (Opsional) Rekam suara 30 detik (tombol tekan/klik rekam besar)
  5. Tombol **"Tempel ke Kanvas"**

---

## 7. Motion, Mikro-Interaksi, & Sound Design

### 7.1 Fisika Animasi (Framer Motion)
* **Paper Spring (Default):** `{ type: "spring", stiffness: 280, damping: 24, mass: 0.9 }` — terasa ringan namun tidak memantul berlebihan seperti karet.
* **Card Flip:** Durasi `0.55s` dengan kurva `[0.22, 1, 0.36, 1]` (*ease-out-quint*).
* **Page Turn / Transition:** Geser horizontal halus disertai sedikit efek rotasi (`2deg`) dan *fade* agar terasa seperti membalik lembar jurnal.

### 7.2 Efek Suara Taktil (Opsional / Toggleable)
* Dimatikan secara *default* atau aktif setelah interaksi klik pertama (sesuai kebijakan *autoplay* browser), dengan ikon speaker kecil di pojok:
  * *Paper flip* (gesekan kertas halus) saat membalik polaroid atau pindah halaman.
  * *Cassette click* (klik mekanis pendek) saat menekan tombol play pada *voice note*.
  * *Paper pop* (suara tempel lembut) saat menaruh stiker di editor.

---

## 8. Aksesibilitas (A11y) & Kinerja Visual

1. **Kontras Teks:** Semua teks UI Chrome memenuhi standar minimal **WCAG AA (4.5:1)** (`#2C2621` di atas `#FDFBF7` memiliki rasio > 13:1).
2. **Ukuran Target Sentuh:** Seluruh tombol kontrol di editor mobile, pegangan rotasi (*rotate handle*), dan tombol play *voice note* memiliki area sentuh minimal **`44x44px`**.
3. **Reduced Motion:** Menghormati `prefers-reduced-motion: reduce` dengan mengganti animasi *flip* 3D dan rotasi halaman menjadi *cross-fade* sederhana.
4. **Loading State yang Hangat:** Saat gambar polaroid sedang dimuat di `/k/[slug]`, tampilkan *skeleton* berwarna krem hangat (`#EAE2D6`) dengan teks kecil *"Mengembangkan foto..."* alih-alih spinner abu-abu generik.