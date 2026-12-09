/*
  "Allow A.I. to access your camera" pop-up (Figma frame 006).
  Sits to the right of the camera icon on desktop, under it on tablets,
  and across the bottom of the screen on phones.
*/
export default function CameraPermission({ onAllow, onDeny }) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="camera-permission-title"
      className="fixed inset-x-4 bottom-28 z-40 bg-ink text-paper sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-[calc(100%+24px)] sm:w-[352px] sm:-translate-x-1/2 lg:left-[calc(50%+112px)] lg:top-[calc(50%-38px)] lg:translate-x-0"
    >
      <p
        id="camera-permission-title"
        className="px-4 pb-10 pt-3.5 text-[16px] font-semibold uppercase leading-6 tracking-[-0.02em]"
      >
        Allow A.I. to access your camera
      </p>
      <div className="flex justify-end border-t border-paper">
        <button
          type="button"
          onClick={onDeny}
          className="cursor-pointer px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] opacity-70 transition-opacity hover:opacity-100"
        >
          Deny
        </button>
        <button
          type="button"
          onClick={onAllow}
          autoFocus
          className="cursor-pointer px-4 pb-2.5 pt-[9px] text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] transition-opacity hover:opacity-80"
        >
          Allow
        </button>
      </div>
    </div>
  );
}