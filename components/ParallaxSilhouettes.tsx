"use client";

import { useEffect, useRef } from "react";

interface ParallaxSilhouettesProps {
  variant?: "landing" | "workspace";
}

export function ParallaxSilhouettes({
  variant = "landing",
}: ParallaxSilhouettesProps) {
  const farRef = useRef<HTMLDivElement | null>(null);
  const midRef = useRef<HTMLDivElement | null>(null);
  const nearRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      if (farRef.current) {
        farRef.current.style.transform = `translate3d(0, ${Math.round(y * -0.08)}px, 0)`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `translate3d(0, ${Math.round(y * -0.18)}px, 0)`;
      }
      if (nearRef.current) {
        nearRef.current.style.transform = `translate3d(0, ${Math.round(y * -0.28)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const opacityClass = variant === "workspace" ? "opacity-55" : "opacity-100";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${opacityClass}`}
    >
      {/* Far parallax depth: broad botanical sprigs and torn postal frames */}
      <div ref={farRef} className="absolute inset-0 will-change-transform">
        {/* Pressed eucalyptus sprig top-left */}
        <svg
          viewBox="0 0 260 420"
          className="absolute -left-10 top-14 w-44 md:w-64 text-[#C6B39A]/40"
          fill="currentColor"
        >
          <path
            d="M42 405 C64 312, 92 214, 152 30"
            stroke="currentColor"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="64" cy="318" rx="34" ry="15" transform="rotate(-34 64 318)" />
          <ellipse cx="108" cy="288" rx="32" ry="14" transform="rotate(24 108 288)" />
          <ellipse cx="82" cy="236" rx="35" ry="15" transform="rotate(-30 82 236)" />
          <ellipse cx="132" cy="206" rx="30" ry="13" transform="rotate(22 132 206)" />
          <ellipse cx="106" cy="150" rx="31" ry="13" transform="rotate(-26 106 150)" />
          <ellipse cx="156" cy="126" rx="28" ry="12" transform="rotate(20 156 126)" />
          <ellipse cx="134" cy="76" rx="24" ry="11" transform="rotate(-18 134 76)" />
          <ellipse cx="164" cy="48" rx="18" ry="9" transform="rotate(14 164 48)" />
        </svg>

        {/* Serrated postage stamp silhouette top-right */}
        <svg
          viewBox="0 0 220 260"
          className="absolute -right-8 top-28 w-40 md:w-56 text-[#CBB8A0]/35 rotate-12"
          fill="currentColor"
        >
          <path d="M18 12 h184 v236 h-184 z" />
          <g fill="#F4EFE6">
            <circle cx="18" cy="34" r="9" />
            <circle cx="18" cy="68" r="9" />
            <circle cx="18" cy="102" r="9" />
            <circle cx="18" cy="136" r="9" />
            <circle cx="18" cy="170" r="9" />
            <circle cx="18" cy="204" r="9" />
            <circle cx="18" cy="234" r="9" />
            <circle cx="202" cy="34" r="9" />
            <circle cx="202" cy="68" r="9" />
            <circle cx="202" cy="102" r="9" />
            <circle cx="202" cy="136" r="9" />
            <circle cx="202" cy="170" r="9" />
            <circle cx="202" cy="204" r="9" />
            <circle cx="202" cy="234" r="9" />
          </g>
          <rect
            x="40"
            y="36"
            width="140"
            height="188"
            fill="none"
            stroke="#F4EFE6"
            strokeWidth="4"
            strokeDasharray="6 6"
          />
        </svg>

        {/* Large botanical fern lower-right */}
        <svg
          viewBox="0 0 280 340"
          className="absolute -right-8 top-[68vh] w-48 md:w-72 text-[#BFA98E]/32 -rotate-12"
          fill="currentColor"
        >
          <path
            d="M238 320 C192 238, 134 156, 48 28"
            stroke="currentColor"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="192" cy="252" rx="38" ry="13" transform="rotate(18 192 252)" />
          <ellipse cx="146" cy="222" rx="34" ry="12" transform="rotate(-48 146 222)" />
          <ellipse cx="152" cy="174" rx="36" ry="13" transform="rotate(16 152 174)" />
          <ellipse cx="104" cy="144" rx="32" ry="11" transform="rotate(-44 104 144)" />
          <ellipse cx="110" cy="98" rx="30" ry="11" transform="rotate(12 110 98)" />
          <ellipse cx="68" cy="70" rx="26" ry="10" transform="rotate(-40 68 70)" />
        </svg>
      </div>

      {/* Mid parallax depth: scissors, polaroid frame, cassette, sealed letter */}
      <div ref={midRef} className="absolute inset-0 will-change-transform">
        {/* Vintage craft scissors silhouette left-middle */}
        <svg
          viewBox="0 0 240 220"
          className="hidden sm:block absolute left-[4%] top-[54vh] w-36 md:w-48 text-[#B89F82]/32 -rotate-12"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="56" cy="164" r="24" />
          <circle cx="106" cy="186" r="24" />
          <path d="M74 146 L194 34" />
          <path d="M112 162 L212 94" />
          <circle cx="122" cy="108" r="5" fill="currentColor" />
        </svg>

        {/* Polaroid outline cutout right-middle */}
        <svg
          viewBox="0 0 200 240"
          className="absolute right-[6%] top-[44vh] w-32 md:w-44 text-[#C2AE95]/32 rotate-6"
          fill="currentColor"
        >
          <rect x="8" y="8" width="184" height="224" rx="8" />
          <rect x="24" y="24" width="152" height="148" rx="3" fill="#F4EFE6" />
        </svg>

        {/* Retro cassette silhouette lower-left */}
        <svg
          viewBox="0 0 260 170"
          className="absolute left-[7%] top-[106vh] w-44 md:w-56 text-[#B7A188]/30 rotate-6"
          fill="currentColor"
        >
          <rect x="8" y="10" width="244" height="150" rx="16" />
          <rect x="34" y="34" width="192" height="62" rx="6" fill="#F4EFE6" />
          <circle cx="88" cy="65" r="18" fill="currentColor" />
          <circle cx="172" cy="65" r="18" fill="currentColor" />
          <circle cx="88" cy="65" r="7" fill="#F4EFE6" />
          <circle cx="172" cy="65" r="7" fill="#F4EFE6" />
          <polygon points="62,152 78,124 182,124 198,152" fill="#F4EFE6" />
        </svg>

        {/* Folded envelope silhouette lower-right */}
        <svg
          viewBox="0 0 240 164"
          className="absolute right-[5%] top-[118vh] w-40 md:w-52 text-[#C4AD93]/32 -rotate-6"
          fill="currentColor"
        >
          <rect x="10" y="12" width="220" height="140" rx="8" />
          <path
            d="M14 18 L120 96 L226 18"
            fill="none"
            stroke="#F4EFE6"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="96" r="16" fill="#F4EFE6" />
        </svg>
      </div>

      {/* Near parallax depth: smaller tactile accents moving fastest */}
      <div ref={nearRef} className="absolute inset-0 will-change-transform">
        {/* Brass paperclip silhouette */}
        <svg
          viewBox="0 0 90 190"
          className="absolute left-[46%] top-[22vh] w-10 md:w-14 text-[#B59E84]/34 rotate-12"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
        >
          <path d="M28 148 V48 a18 18 0 0 1 36 0 V142 a26 26 0 0 1 -52 0 V62" />
        </svg>

        {/* Hand-torn diagonal tape strip silhouette */}
        <svg
          viewBox="0 0 220 60"
          className="hidden md:block absolute right-[28%] top-[86vh] w-44 text-[#C6A789]/28 -rotate-8"
          fill="currentColor"
        >
          <polygon points="8,6 214,2 210,18 218,34 212,56 6,54 12,36 4,20" />
        </svg>

        {/* Ticket stub silhouette bottom-left */}
        <svg
          viewBox="0 0 210 110"
          className="hidden sm:block absolute left-[24%] top-[148vh] w-36 md:w-44 text-[#BCA68E]/30 -rotate-12"
          fill="currentColor"
        >
          <path d="M12 10 h186 v32 a14 14 0 0 0 0 26 v32 h-186 v-32 a14 14 0 0 0 0 -26 z" />
          <line
            x1="142"
            y1="18"
            x2="142"
            y2="92"
            stroke="#F4EFE6"
            strokeWidth="4"
            strokeDasharray="6 6"
          />
        </svg>

        {/* Fountain pen nib silhouette bottom-right */}
        <svg
          viewBox="0 0 130 160"
          className="hidden md:block absolute right-[18%] top-[168vh] w-24 text-[#B49D83]/32 rotate-25"
          fill="currentColor"
        >
          <path d="M65 8 L112 96 L88 148 L42 148 L18 96 Z" />
          <line x1="65" y1="8" x2="65" y2="86" stroke="#F4EFE6" strokeWidth="5" />
          <circle cx="65" cy="92" r="9" fill="#F4EFE6" />
        </svg>
      </div>
    </div>
  );
}
