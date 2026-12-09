/*
  "To get better results make sure to have" + three tips (Figma frames 007, 009, 010).
  - light: white text for use over the camera feed
*/
const TIPS = ["Neutral expression", "Frontal pose", "Adequate lighting"];

export default function CameraTips({ light = false }) {
  const colour = light ? "text-paper" : "text-ink";
  const border = light ? "border-paper" : "border-ink";

  return (
    <div className={`flex flex-col items-center gap-4 text-center ${colour}`}>
      <p className="text-[12px] uppercase leading-6 sm:text-[14px]">
        To get better results make sure to have
      </p>
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1">
        {TIPS.map((tip) => (
          <li key={tip} className="flex items-center gap-2 text-[12px] uppercase leading-6 sm:text-[14px]">
            <span aria-hidden className={`size-2 rotate-45 border ${border}`} />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}