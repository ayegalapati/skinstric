/*
  The three nested dotted diamonds behind the form screens (Figma "rombuses", 762px).
  Scales down on small screens. Pass `children` to place content in the centre.
*/
export default function Rhombuses({ children }) {
  return (
    <div className="relative flex size-[min(90vw,762px)] items-center justify-center">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="animate-spin-slowest absolute size-[70.7%] rotate-45 border-2 border-dotted border-line/30" />
        <span className="animate-spin-slower absolute size-[63%] rotate-45 border-2 border-dotted border-line/50" />
        <span className="animate-spin-slow absolute size-[55%] rotate-45 border-2 border-dotted border-line/80" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}