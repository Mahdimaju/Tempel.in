import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const fraunces = localFont({
  src: "./fonts/fraunces.woff2",
  variable: "--font-fraunces",
  weight: "400 700",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  weight: "400 700",
  display: "swap",
});

const caveat = localFont({
  src: "./fonts/caveat.woff2",
  variable: "--font-caveat",
  weight: "400 700",
  display: "swap",
});

const reenieBeanie = localFont({
  src: "./fonts/reenie-beanie.woff2",
  variable: "--font-reenie",
  weight: "400",
  display: "swap",
});

const courierPrime = localFont({
  src: [
    { path: "./fonts/courier-prime-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/courier-prime-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-courier-prime",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tempel.in | Kanvas Keepsake & Junk Journal Interaktif",
    template: "%s | Tempel.in",
  },
  description:
    "Buat arsip kenangan digital bergaya scrapbook dan junk journal dengan foto polaroid bolak-balik, catatan suara kaset, amplop surat, dan tautan kolaborasi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4EFE6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${caveat.variable} ${reenieBeanie.variable} ${courierPrime.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-desk text-ink font-sans selection:bg-ochre/35 selection:text-ink">
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
