"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DiamondButton from "@/components/DiamondButton";
import Rhombuses from "@/components/Rhombuses";
import { submitPhaseOne, saveUser } from "@/lib/api";

/*
  Phase 1 (Figma frames 002, 504, 505).
  Step 1: name -> Step 2: location -> POST to the API -> Proceed.
*/

// Letters (including accented), with single spaces, hyphens, apostrophes,
// periods or commas between words. No digits or symbols.
const TEXT_ONLY = /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[ '\-.,]{1,2}[A-Za-zÀ-ÖØ-öø-ÿ]+)*\.?$/;

function validate(value, fieldName) {
  const v = value.trim();
  if (!v) return `Please enter your ${fieldName}.`;
  if (/\d/.test(v)) return `Your ${fieldName} can't contain numbers.`;
  if (v.length < 2) return `Your ${fieldName} looks too short.`;
  if (v.length > 50) return `Please keep your ${fieldName} under 50 characters.`;
  if (!TEXT_ONLY.test(v)) return `Please use letters only for your ${fieldName}.`;
  return "";
}

const STEPS = {
  name: { placeholder: "Introduce Yourself", field: "name" },
  location: { placeholder: "Where are you from?", field: "location" },
};

export default function Testing() {
  const router = useRouter();
  const inputRef = useRef(null);

  const [step, setStep] = useState("name"); // "name" | "location" | "loading" | "done"
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");

  // Focus the input whenever a new step appears
  useEffect(() => {
    inputRef.current?.focus();
  }, [step]);

  const value = step === "name" ? name : location;
  const setValue = step === "name" ? setName : setLocation;

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(value, STEPS[step].field);
    if (message) {
      setError(message);
      return;
    }
    setError("");

    if (step === "name") {
      setName(name.trim());
      setStep("location");
      return;
    }

    // Final step: send both values to the API
    const payload = { name: name.trim(), location: location.trim() };
    setStep("loading");
    try {
      const data = await submitPhaseOne(payload);
      console.log("Phase 1 response:", data);
      saveUser(payload);
      setStep("done");
    } catch (err) {
      console.error(err);
      setError("Something went wrong sending your details. Please try again.");
      setStep("location");
    }
  }

  function handleBack() {
    setError("");
    if (step === "location") setStep("name");
    else router.push("/");
  }

  return (
    <main className="relative flex h-dvh min-h-[640px] w-full flex-col overflow-hidden">
      <p className="absolute left-8 top-[86px] text-[16px] font-semibold uppercase leading-6 tracking-[-0.02em]">
        To start analysis
      </p>

      <div className="flex flex-1 items-center justify-center">
        <Rhombuses>
          {step === "name" || step === "location" ? (
            <form onSubmit={handleSubmit} className="flex flex-col items-center" noValidate>
              <label
                htmlFor="intro-input"
                className="mb-1 text-[14px] uppercase leading-6 text-ink/40"
              >
                Click to type
              </label>
              <input
                id="intro-input"
                ref={inputRef}
                type="text"
                autoComplete="off"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError("");
                }}
                placeholder={STEPS[step].placeholder}
                aria-invalid={!!error}
                aria-describedby={error ? "intro-error" : undefined}
                className="w-[min(80vw,420px)] border-b border-ink bg-transparent pb-1 text-center text-[36px] leading-[1.1] tracking-[-0.07em] text-ink outline-none placeholder:text-ink sm:text-[60px] sm:leading-[64px]"
              />
              {/* Fixed-height slot so the layout doesn't jump when an error appears */}
              <p
                id="intro-error"
                role="alert"
                className="mt-3 h-5 text-center text-[12px] uppercase text-red-600"
              >
                {error}
              </p>
              {/* Hidden submit so Enter works; the visible prompt is the hint below */}
              <button type="submit" className="sr-only">
                Submit
              </button>
              <p className="text-[10px] uppercase tracking-wide text-ink/40">Press enter to continue</p>
            </form>
          ) : step === "loading" ? (
            <div className="flex flex-col items-center gap-4">
              <p className="text-[16px] uppercase text-ink/60">Processing submission</p>
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-2 animate-bounce rounded-full bg-ink/50"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-[28px] tracking-[-0.05em] sm:text-[36px]">Thank you!</p>
              <p className="text-[14px] uppercase text-ink/60">Proceed for the next step</p>
            </div>
          )}
        </Rhombuses>
      </div>

      {/* Bottom navigation */}
      <div className="absolute inset-x-8 bottom-9 flex items-center justify-between">
        <DiamondButton label="Back" direction="left" onClick={handleBack} />
        {step === "done" && <DiamondButton label="Proceed" direction="right" href="/result" />}
      </div>
    </main>
  );
}