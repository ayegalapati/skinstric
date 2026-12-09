"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Thin square bracket drawn with borders (matches the Figma "[ INTRO ]" marks)
function Bracket({ side }) {
  const sides = side === "left" ? "border-l border-t border-b" : "border-r border-t border-b";
  return <span aria-hidden className={`inline-block h-[17px] w-[4px] border-current ${sides}`} />;
}

// Pages that show "[ ANALYSIS ]" instead of "[ INTRO ]" in the header
const ANALYSIS_PAGES = ["/select", "/summary", "/camera"];
// Pages with a dark (camera) background, so the header text turns white
const DARK_PAGES = ["/camera"];

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const section = ANALYSIS_PAGES.some((p) => pathname.startsWith(p)) ? "Analysis" : "Intro";
  const isDark = DARK_PAGES.some((p) => pathname.startsWith(p));

  return (
    <header
      className={`absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between px-8 ${
        isDark ? "text-paper" : "text-ink"
      }`}
    >
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em]"
        >
          Skinstric
        </Link>
        <div className="flex items-center gap-1.5 opacity-60">
          <Bracket side="left" />
          <span className="text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em]">
            {section}
          </span>
          <Bracket side="right" />
        </div>
      </div>

      {/* "Enter code" only shows on the landing page in the design */}
      {isHome && (
        <button
          type="button"
          className="bg-ink px-4 py-2 text-[10px] font-semibold uppercase leading-4 tracking-[-0.02em] text-paper"
        >
          Enter code
        </button>
      )}
    </header>
  );
}