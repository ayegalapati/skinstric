"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LuAperture, LuCamera, LuCameraOff } from "react-icons/lu";
import CameraTips from "@/components/CameraTips";
import DiamondButton from "@/components/DiamondButton";
import Rhombuses from "@/components/Rhombuses";
import { submitPhaseTwo, saveAnalysis } from "@/lib/api";
import { prepareImage } from "@/lib/image";

/*
  Phase 3: selfie (Figma frames 007, 009 and 010).
  starting  -> "Setting up camera ..."
  live      -> full-screen camera feed + TAKE PICTURE
  captured  -> frozen photo + "GREAT SHOT!", Back = retake, Proceed = analyse
  analysing -> sending to the API, then /select
  error     -> no permission / no camera
*/

// Turn getUserMedia errors into something a person can act on
function cameraErrorMessage(err) {
  switch (err?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Camera access was blocked. Allow camera access in your browser's address bar, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera was found on this device.";
    case "NotReadableError":
      return "Your camera is being used by another app. Close it and try again.";
    case "Unsupported":
      return "This browser can't use the camera. Camera access needs HTTPS (or localhost) and a modern browser.";
    default:
      return "We couldn't start your camera. Please try again.";
  }
}

export default function Camera() {
  const router = useRouter();
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState("starting");
  const [photo, setPhoto] = useState(null); // data URL of the captured photo
  const [error, setError] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // Ask for the camera and attach it to the <video>.
  // isCancelled lets the effect ignore a stream that arrives after the page was left.
  const openCamera = useCallback(async (isCancelled = () => false) => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw Object.assign(new Error("Unsupported"), { name: "Unsupported" });
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      if (isCancelled()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setStatus("live");
    } catch (err) {
      if (isCancelled()) return;
      console.error(err);
      setError(cameraErrorMessage(err));
      setStatus("error");
    }
  }, []);

  // Start the camera on load, and always turn it off when leaving the page
  useEffect(() => {
    let cancelled = false;
    // State only changes once the browser answers the camera request, so this is safe
    // eslint-disable-next-line react-hooks/set-state-in-effect
    openCamera(() => cancelled);
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [openCamera, stopCamera]);

  // "Try again" / "Retake": show the setting-up screen and ask again
  function restartCamera() {
    stopCamera();
    setError("");
    setStatus("starting");
    openCamera();
  }

  function takePicture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    // Draw the current frame, mirrored so the photo matches what the user saw
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setPhoto(canvas.toDataURL("image/jpeg", 0.92));
    setStatus("captured");
    stopCamera();
  }

  function retake() {
    setPhoto(null);
    restartCamera();
  }

  async function analyse() {
    try {
      setStatus("analysing");
      const { base64 } = await prepareImage(photo);
      const data = await submitPhaseTwo(base64);
      console.log("Phase 3 response:", data);
      saveAnalysis(data);
      router.push("/select");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("captured");
    }
  }

  const showFeed = status === "live" || status === "captured" || status === "analysing";

  return (
    <main className="relative h-dvh min-h-[560px] w-full overflow-hidden bg-[#cdcecc]">
      {/* Live camera feed (mirrored like a mirror). Kept mounted so the ref is ready. */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 size-full -scale-x-100 object-cover ${
          status === "live" ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Captured photo (already mirrored when drawn) */}
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="Your photo" className="absolute inset-0 size-full object-cover" />
      )}

      {/* Dark gradient at the bottom so the white text stays readable on any background */}
      {showFeed && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
      )}

      {/* ---------- Setting up camera (007) ---------- */}
      {status === "starting" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 bg-paper px-4">
          <Rhombuses size={480}>
            <div className="flex flex-col items-center gap-6">
              <span className="flex size-[100px] items-center justify-center rounded-full border border-ink sm:size-[136px]">
                <span className="flex size-[84px] items-center justify-center rounded-full border-[3px] border-ink sm:size-[116px]">
                  <LuAperture className="size-[56px] text-ink sm:size-[80px]" />
                </span>
              </span>
              <p className="text-[14px] font-semibold uppercase tracking-[-0.02em] sm:text-[16px]">
                Setting up camera ...
              </p>
            </div>
          </Rhombuses>
          <div className="absolute inset-x-4 bottom-10">
            <CameraTips />
          </div>
        </div>
      )}

      {/* ---------- Error ---------- */}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-paper px-6 text-center">
          <LuCameraOff className="size-12 text-ink/60" />
          <p role="alert" className="max-w-[420px] text-[14px] uppercase leading-6">
            {error}
          </p>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={restartCamera}
              className="cursor-pointer bg-ink px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] text-paper"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => router.push("/result")}
              className="cursor-pointer border border-ink px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em]"
            >
              Upload instead
            </button>
          </div>
        </div>
      )}

      {/* ---------- Live: TAKE PICTURE (009) ---------- */}
      {status === "live" && (
        <button
          type="button"
          onClick={takePicture}
          className="group absolute bottom-60 left-1/2 z-10 flex -translate-x-1/2 cursor-pointer items-center gap-4 text-paper md:bottom-auto md:left-auto md:right-8 md:top-1/2 md:-translate-y-1/2 md:translate-x-0"
        >
          <span className="hidden text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] opacity-70 md:inline">
            Take picture
          </span>
          <span className="flex size-[72px] items-center justify-center rounded-full border border-paper transition-transform duration-200 group-hover:scale-105 group-active:scale-95 md:size-[62px]">
            <span className="flex size-[60px] items-center justify-center rounded-full bg-paper md:size-[50px]">
              <LuCamera className="size-6 text-ink/70" />
            </span>
          </span>
          <span className="sr-only md:hidden">Take picture</span>
        </button>
      )}

      {/* ---------- Captured: GREAT SHOT! (010) ---------- */}
      {(status === "captured" || status === "analysing") && (
        <p className="absolute inset-x-0 top-[100px] z-10 text-center text-[14px] font-semibold uppercase tracking-[-0.02em] text-paper sm:top-[255px]">
          {status === "analysing" ? "Analysing ..." : "Great shot!"}
        </p>
      )}

      {/* Tips over the feed */}
      {showFeed && (
        <div className="absolute inset-x-4 bottom-24 z-10 md:bottom-9">
          <CameraTips light />
        </div>
      )}

      {/* API error after capture */}
      {status === "captured" && error && (
        <p
          role="alert"
          className="absolute inset-x-4 top-[140px] z-10 text-center text-[12px] uppercase text-red-300 sm:top-[290px]"
        >
          {error}
        </p>
      )}

      {/* Bottom navigation */}
      {status !== "starting" && status !== "error" && (
        <div className="absolute inset-x-8 bottom-9 z-20 flex items-center justify-between text-paper [&_span]:border-paper [&_svg]:text-paper">
          {status === "live" ? (
            <DiamondButton label="Back" direction="left" href="/result" />
          ) : (
            <DiamondButton
              label="Retake"
              direction="left"
              onClick={retake}
              disabled={status === "analysing"}
            />
          )}
          {status !== "live" && (
            <DiamondButton
              label="Proceed"
              direction="right"
              onClick={analyse}
              disabled={status === "analysing"}
            />
          )}
        </div>
      )}
    </main>
  );
}