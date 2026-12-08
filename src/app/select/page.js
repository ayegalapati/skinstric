"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DiamondButton from "@/components/DiamondButton";
import Rhombuses from "@/components/Rhombuses";
import { loadAnalysis } from "@/lib/api";

/*
  A.I. Analysis menu (Figma frame 012).
  Four diamonds; only Demographics is active for the internship.
  Built as a 2x2 grid rotated 45deg, so the cells land top / right / left / bottom.
*/
const TILES = [
  { label: "Demographics", href: "/summary" }, // top
  { label: "Cosmetic concerns" }, // right
  { label: "Skin type details" }, // left
  { label: "Weather" }, // bottom
];

export default function Select() {
  const router = useRouter();

  // No analysis yet (e.g. page opened directly)? Send the user back to upload.
  useEffect(() => {
    if (!loadAnalysis()) router.replace("/result");
  }, [router]);

  return (
    <main className="relative min-h-dvh w-full overflow-hidden">
      <div className="absolute left-8 top-[86px] z-10 max-w-[336px]">
        <p className="text-[16px] font-semibold uppercase leading-6 tracking-[-0.02em]">
          A. I. Analysis
        </p>
        <p className="mt-2 text-[14px] uppercase leading-6">
          A. I. has estimated the following.
          <br />
          Fix estimated information if needed.
        </p>
      </div>

      <div className="flex min-h-dvh items-center justify-center pt-24 md:pt-0">
        <Rhombuses spin={false}>
          <div className="grid rotate-45 grid-cols-2 gap-[5px]">
            {TILES.map((tile) => {
              const inner = (
                <span className="flex size-full -rotate-45 items-center justify-center px-2 text-center text-[12px] font-semibold uppercase leading-5 tracking-[-0.02em] sm:text-[16px] sm:leading-6">
                  {tile.label}
                </span>
              );
              const box =
                "flex size-[100px] items-center justify-center sm:size-[154px] transition-colors duration-200";

              return tile.href ? (
                <Link
                  key={tile.label}
                  href={tile.href}
                  className={`${box} bg-[#e1e1e2] hover:bg-[#c1c2c3]`}
                >
                  {inner}
                </Link>
              ) : (
                <div
                  key={tile.label}
                  aria-disabled="true"
                  title="Coming soon"
                  className={`${box} cursor-not-allowed bg-[#f3f3f4]`}
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </Rhombuses>
      </div>

      <div className="absolute inset-x-8 bottom-9 flex items-center justify-between">
        <DiamondButton label="Back" direction="left" href="/result" />
        <DiamondButton label="Get summary" direction="right" href="/summary" />
      </div>
    </main>
  );
}