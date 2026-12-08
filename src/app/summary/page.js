"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DiamondButton from "@/components/DiamondButton";
import { loadAnalysis, loadConfirmed, saveConfirmed } from "@/lib/api";

/*
  Demographics (Figma frames 013 and 014).
  - Left: Race / Age / Sex tabs showing the currently selected value for each
  - Middle: the selected value with a confidence ring
  - Right: every option for the active tab, sorted high -> low, to 2 decimal places.
    Clicking an option makes it the user's actual value and updates the left tab.
*/

const CATEGORIES = [
  { key: "race", label: "Race" },
  { key: "age", label: "Age" },
  { key: "gender", label: "Sex" },
];

// "east asian" -> "East Asian"
const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());
const percent = (v) => (v * 100).toFixed(2);

// Sort each category's scores high -> low: { race: [["east asian", 0.25], ...], ... }
function sortScores(data) {
  return Object.fromEntries(
    CATEGORIES.map(({ key }) => [
      key,
      Object.entries(data?.[key] || {}).sort((a, b) => b[1] - a[1]),
    ])
  );
}

// The AI's top pick in each category
function topPicks(sorted) {
  return Object.fromEntries(CATEGORIES.map(({ key }) => [key, sorted[key][0]?.[0]]));
}

function ConfidenceRing({ value }) {
  const radius = 49;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative aspect-square w-full max-w-[384px]">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#c1c2c3" strokeWidth="0.6" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#1a1b1c"
          strokeWidth="0.9"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <p className="absolute inset-0 flex items-center justify-center text-[32px] leading-10 tracking-[-0.05em] sm:text-[40px]">
        {Math.round(value * 100)}
        <span className="mb-4 text-[18px] sm:text-[24px]">%</span>
      </p>
    </div>
  );
}

// 12px diamond radio marker; filled centre when selected
function RadioDiamond({ checked, inverted }) {
  const colour = inverted ? "border-paper" : "border-ink";
  const fill = inverted ? "bg-paper" : "bg-ink";
  return (
    <span className={`relative flex size-3 shrink-0 rotate-45 items-center justify-center border ${colour}`}>
      {checked && <span className={`size-1.5 ${fill}`} />}
    </span>
  );
}

export default function Summary() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState(null);
  const [selected, setSelected] = useState({}); // { race, age, gender }
  const [active, setActive] = useState("race");
  const [saved, setSaved] = useState(false);

  // Load the API result saved in Phase 2 (localStorage is only available in the browser)
  useEffect(() => {
    const data = loadAnalysis();
    if (!data) {
      router.replace("/result");
      return;
    }
    const picks = topPicks(sortScores(data));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnalysis(data);
    setSelected({ ...picks, ...(loadConfirmed() || {}) });
  }, [router]);

  const sorted = useMemo(() => sortScores(analysis), [analysis]);

  if (!analysis) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-[14px] uppercase text-ink/60">Loading results ...</p>
      </main>
    );
  }

  const activeLabel = CATEGORIES.find((c) => c.key === active).label;
  const activeValue = selected[active];
  const activeScore = analysis[active]?.[activeValue] ?? 0;

  function choose(option) {
    setSelected((prev) => ({ ...prev, [active]: option }));
    setSaved(false);
  }

  function reset() {
    setSelected(topPicks(sorted));
    setSaved(false);
  }

  function confirm() {
    saveConfirmed(selected);
    setSaved(true);
  }

  return (
    <main className="relative min-h-dvh w-full px-4 pb-40 pt-[86px] sm:px-8 lg:pb-32">
      {/* Title block */}
      <p className="text-[16px] font-semibold uppercase leading-6 tracking-[-0.02em]">
        A. I. Analysis
      </p>
      <h1 className="-ml-[3px] mt-1 text-[44px] uppercase leading-[1] tracking-[-0.06em] sm:text-[72px] sm:leading-[64px]">
        Demographics
      </h1>
      <p className="mt-2 text-[14px] uppercase leading-6">Predicted race &amp; age</p>

      {/* Three columns on desktop, stacked on mobile */}
      <div className="mt-10 grid gap-4 lg:mt-[54px] lg:h-[544px] lg:grid-cols-[208px_1fr_448px]">
        {/* Left: category tabs */}
        <div className="grid grid-cols-3 gap-2 lg:flex lg:flex-col">
          {CATEGORIES.map(({ key, label }) => {
            const isActive = key === active;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`flex h-[88px] cursor-pointer flex-col justify-between border-t p-2 text-left text-[13px] font-semibold uppercase leading-6 tracking-[-0.02em] transition-colors sm:p-4 sm:text-[16px] lg:h-[104px] lg:px-4 lg:py-2.5 ${
                  isActive
                    ? "border-ink/30 bg-ink text-paper"
                    : "border-ink bg-[#f3f3f4] text-ink hover:bg-[#e1e1e2]"
                }`}
              >
                <span className="truncate">{selected[key]}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Middle: selected value + ring */}
        <section className="relative flex min-h-[340px] flex-col border-t border-ink bg-[#f3f3f4] p-4">
          <h2 className="text-[28px] leading-10 tracking-[-0.05em] sm:text-[40px]">
            {activeValue && (active === "age" ? `${activeValue} y.o.` : titleCase(activeValue))}
          </h2>
          <div className="flex flex-1 items-center justify-center lg:items-end lg:justify-end">
            <div className="w-[240px] sm:w-[300px] lg:w-[384px]">
              <ConfidenceRing value={activeScore} />
            </div>
          </div>
        </section>

        {/* Right: options list */}
        <section className="border-t border-ink bg-[#f3f3f4] pb-2">
          <div className="flex justify-between px-4 py-3.5 text-[16px] font-medium uppercase leading-6 tracking-[-0.02em] opacity-80">
            <span>{activeLabel}</span>
            <span>A. I. Confidence</span>
          </div>
          <ul role="radiogroup" aria-label={activeLabel}>
            {sorted[active].map(([option, score]) => {
              const isChecked = option === activeValue;
              return (
                <li key={option}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isChecked}
                    onClick={() => choose(option)}
                    className={`flex h-12 w-full cursor-pointer items-center gap-3 px-4 text-[16px] leading-6 tracking-[-0.02em] transition-colors ${
                      isChecked ? "bg-ink text-paper" : "hover:bg-[#e1e1e2]"
                    }`}
                  >
                    <RadioDiamond checked={isChecked} inverted={isChecked} />
                    <span className="flex-1 text-left">{titleCase(option)}</span>
                    <span>{percent(score)} %</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Bottom bar */}
      <div className="absolute inset-x-4 bottom-9 flex flex-col gap-4 sm:inset-x-8 lg:flex-row lg:items-center lg:justify-between">
        <p className="order-first text-center text-[14px] leading-6 tracking-[-0.02em] text-line lg:order-none lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          {saved ? "Saved! Your answers have been confirmed." : "If A.I. estimate is wrong, select the correct one."}
        </p>
        <div className="flex items-center justify-between lg:contents">
          <DiamondButton label="Back" direction="left" href="/select" />
          <div className="flex gap-4">
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer border border-ink px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] transition-colors hover:bg-[#e1e1e2]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={confirm}
              className="cursor-pointer bg-ink px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] text-paper transition-opacity hover:opacity-85"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}