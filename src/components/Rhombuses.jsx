/*
  The three nested dotted diamonds (Figma "rombuses").
  - size: outer size in px on desktop (762 on the form screens, 482 on the upload screen)
  - maxVw: cap as a % of screen width, so it shrinks on phones
  Scales down on small screens. Pass `children` to place content in the centre.
*/
export default function Rhombuses({ children, size = 762, maxVw = 90, spin = true, className = "" }) {
  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: `min(${maxVw}vw, ${size}px)`, height: `min(${maxVw}vw, ${size}px)` }}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          className={`${spin ? "animate-spin-slowest" : ""} absolute size-[70.7%] rotate-45 border-2 border-dotted border-line/30`}
        />
        <span
          className={`${spin ? "animate-spin-slower" : ""} absolute size-[63%] rotate-45 border-2 border-dotted border-line/50`}
        />
        <span
          className={`${spin ? "animate-spin-slow" : ""} absolute size-[55%] rotate-45 border-2 border-dotted border-line/80`}
        />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}