"use client";

import { useState } from "react";
import DiamondButton from "@/components/DiamondButton";

/*
  Landing page (Figma frames 000 and 001).
  Hovering "TAKE TEST" slides the heading left and hides the left side;
  hovering "DISCOVER A.I." does the mirror image.
*/
export default function Home() {
  const [hovered, setHovered] = useState(null); // null | "left" | "right"

  const headingPosition =
    hovered === "right"
      ? "lg:left-8 lg:translate-x-0 lg:text-left"
      : hovered === "left"
        ? "lg:left-[calc(100%-2rem)] lg:-translate-x-full lg:text-right"
        : "lg:left-1/2 lg:-translate-x-1/2 lg:text-center";

  return (
    <main className="relative h-dvh min-h-[600px] w-full overflow-hidden">
      {/* Mobile / tablet: diamond frame behind the heading */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[350px] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-dotted border-line lg:hidden" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-dotted border-line/50 lg:hidden" />

      {/* Left half-diamond + DISCOVER A.I. */}
      <div
        className={`absolute left-0 top-1/2 hidden -translate-y-1/2 transition-opacity duration-500 lg:block ${
          hovered === "right" ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="pointer-events-none absolute left-0 top-1/2 size-[426px] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-dashed border-line" />
        <div
          className="relative pl-8"
          onMouseEnter={() => setHovered("left")}
          onMouseLeave={() => setHovered(null)}
        >
          <DiamondButton label="Discover A.I." direction="left" />
        </div>
      </div>

      {/* Right half-diamond + TAKE TEST */}
      <div
        className={`absolute right-0 top-1/2 hidden -translate-y-1/2 transition-opacity duration-500 lg:block ${
          hovered === "left" ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="pointer-events-none absolute right-0 top-1/2 size-[426px] -translate-y-1/2 translate-x-1/2 rotate-45 border border-dashed border-line" />
        <div
          className="relative pr-8"
          onMouseEnter={() => setHovered("right")}
          onMouseLeave={() => setHovered(null)}
        >
          <DiamondButton label="Take test" direction="right" href="/testing" />
        </div>
      </div>

      {/* Heading */}
      <h1
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-[60px] font-light leading-[1] tracking-[-0.07em] transition-all duration-700 ease-in-out sm:text-[90px] lg:text-[128px] lg:leading-[120px] ${headingPosition}`}
      >
        Sophisticated
        <br />
        skincare
      </h1>

      {/* Mobile / tablet: description + CTA under the heading */}
      <div className="absolute inset-x-0 top-[calc(50%+110px)] flex flex-col items-center gap-6 px-8 text-center lg:hidden">
        <p className="max-w-[300px] text-[14px] uppercase leading-6 text-ink/70">
          Skinstric developed an A.I. that creates a highly-personalised routine tailored to what
          your skin needs.
        </p>
        <DiamondButton label="Enter experience" direction="right" href="/testing" />
      </div>

      {/* Desktop: description bottom-left */}
      <p className="absolute bottom-[26px] left-8 hidden max-w-[316px] text-[14px] uppercase leading-6 lg:block">
        Skinstric developed an A.I. that creates a highly-personalised routine tailored to what
        your skin needs.
      </p>
    </main>
  );
}