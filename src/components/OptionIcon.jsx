/*
  One of the two big choices on /result (Figma frame 005):
  a dotted diamond, a round icon button in the middle, and a label
  joined to the icon by a thin diagonal line.
  - labelPosition: "top-right" (camera) or "bottom-left" (gallery)
  - dimmed: greys the option out (used while the camera pop-up is open)
  - children: optional pop-up placed beside the icon
*/
import Rhombuses from "@/components/Rhombuses";

export default function OptionIcon({ icon: Icon, label, labelPosition, onClick, disabled, dimmed, children }) {
  const isTopRight = labelPosition === "top-right";

  return (
    <Rhombuses size={482} maxVw={65} className={children ? "z-20" : ""}>
      <div className={`relative transition-opacity duration-300 ${dimmed ? "opacity-30" : ""}`}>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={label.join(" ")}
          className="group relative flex size-[100px] cursor-pointer items-center justify-center rounded-full border border-ink transition-transform duration-300 hover:scale-105 disabled:cursor-wait disabled:opacity-50 sm:size-[136px]"
        >
          <span className="flex size-[84px] items-center justify-center rounded-full border-[3px] border-ink sm:size-[116px]">
            <Icon className="size-[56px] text-ink sm:size-[80px]" />
          </span>
        </button>

        {/* Leader line + dot + label (hidden on very small screens) */}
        <div
          className={`pointer-events-none absolute hidden sm:block ${
            isTopRight ? "bottom-[85%] left-[85%]" : "right-[85%] top-[85%]"
          }`}
        >
          <span
            className={`absolute block h-px w-[86px] bg-ink ${
              isTopRight ? "bottom-0 left-0 origin-left -rotate-[42deg]" : "right-0 top-0 origin-right -rotate-[42deg]"
            }`}
          />
          <span
            className={`absolute block size-[5px] rounded-full border border-ink bg-paper ${
              isTopRight ? "bottom-[54px] left-[62px]" : "right-[62px] top-[54px]"
            }`}
          />
          <p
            className={`absolute whitespace-nowrap text-[14px] uppercase leading-6 ${
              isTopRight ? "bottom-[30px] left-[72px]" : "right-[72px] top-[48px] text-right"
            }`}
          >
            {label[0]}
            <br />
            {label[1]}
          </p>
        </div>

        {/* Label under the icon on phones */}
        <p className="mt-4 text-center text-[12px] uppercase leading-5 sm:hidden">
          {label.join(" ")}
        </p>
      </div>
      {children}
    </Rhombuses>
  );
}