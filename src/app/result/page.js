"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LuAperture } from "react-icons/lu";
import { PiImageSquareFill } from "react-icons/pi";
import DiamondButton from "@/components/DiamondButton";
import OptionIcon from "@/components/OptionIcon";
import CameraPermission from "@/components/CameraPermission";
import Rhombuses from "@/components/Rhombuses";
import { submitPhaseTwo, saveAnalysis } from "@/lib/api";
import { prepareImage, isImageFile } from "@/lib/image";

/*
  Phase 2 (Figma frames 005, 006 and 011).
  Choose "scan your face" (asks permission, then goes to /camera) or
  "access gallery" (upload): convert the image to Base64, send it to the API, then go to /select.
*/
export default function Result() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(null); // data URL of the chosen image
  const [status, setStatus] = useState("idle"); // "idle" | "loading" | "error"
  const [error, setError] = useState("");
  const [askCamera, setAskCamera] = useState(false); // shows the camera pop-up

  async function analyse(file) {
    setError("");
    if (!isImageFile(file)) {
      setError("Please choose an image file (JPG, PNG, HEIC...).");
      return;
    }

    try {
      setStatus("loading");
      const { base64, dataUrl } = await prepareImage(file);
      setPreview(dataUrl);

      const data = await submitPhaseTwo(base64);
      console.log("Phase 2 response:", data);
      saveAnalysis(data);
      router.push("/select");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the user pick the same file again after an error
    if (file) analyse(file);
  }

  const loading = status === "loading";

  return (
    <main className="relative min-h-dvh w-full overflow-hidden">
      <p className="absolute left-8 top-[86px] text-[16px] font-semibold uppercase leading-6 tracking-[-0.02em]">
        To start analysis
      </p>

      {/* Preview of the chosen image (top-right) */}
      <div className="absolute right-8 top-[86px] hidden w-[136px] md:block">
        <p className="mb-1 text-[14px] uppercase leading-6">Preview</p>
        <div className="flex size-[136px] items-center justify-center overflow-hidden border border-line/50 bg-white">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your selected photo" className="size-full object-cover" />
          )}
        </div>
      </div>

      {loading ? (
        // "Preparing your analysis ..." (Figma frame 011)
        <div className="flex min-h-dvh items-center justify-center">
          <Rhombuses>
            <div className="flex flex-col items-center gap-6">
              <p className="text-[16px] font-semibold uppercase tracking-[-0.02em]">
                Preparing your analysis ...
              </p>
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
          </Rhombuses>
        </div>
      ) : (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-0 px-4 pb-28 pt-32 lg:flex-row lg:justify-around lg:gap-8 lg:py-0">
          <OptionIcon
            icon={LuAperture}
            label={["Allow A.I.", "to scan your face"]}
            labelPosition="top-right"
            onClick={() => setAskCamera(true)}
          >
            {askCamera && (
              <CameraPermission
                onAllow={() => router.push("/camera")}
                onDeny={() => setAskCamera(false)}
              />
            )}
          </OptionIcon>
          <OptionIcon
            icon={PiImageSquareFill}
            label={["Allow A.I.", "access gallery"]}
            labelPosition="bottom-left"
            onClick={() => fileInputRef.current?.click()}
            disabled={askCamera}
            dimmed={askCamera}
          />
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {error && (
        <p
          role="alert"
          className="absolute inset-x-0 bottom-28 text-center text-[12px] uppercase text-red-600"
        >
          {error}
        </p>
      )}

      <div className="absolute inset-x-8 bottom-9 flex items-center justify-between">
        <DiamondButton label="Back" direction="left" href="/testing" disabled={loading} />
      </div>
    </main>
  );
}