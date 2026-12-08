import Link from "next/link";
import { BiSolidLeftArrow, BiSolidRightArrow } from "react-icons/bi";

/*
  The 44px diamond-with-triangle button used for BACK / PROCEED / TAKE TEST / DISCOVER A.I.
  - direction: "left" | "right" (which way the triangle points, and which side the label sits)
  - href: renders a Link; otherwise renders a <button> (pass onClick / type)
*/
export default function DiamondButton({
  label,
  direction = "left",
  href,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  ...rest
}) {
  const icon = (
    <span className="relative flex size-11 shrink-0 items-center justify-center">
      {/* rotated square outline; grows slightly on hover */}
      <span className="absolute size-[30px] rotate-45 border border-ink transition-transform duration-300 group-hover:scale-110" />
      {direction === "left" ? (
        <BiSolidLeftArrow className="relative size-[9px] text-ink" />
      ) : (
        <BiSolidRightArrow className="relative size-[9px] text-ink" />
      )}
    </span>
  );

  const text = (
    <span className="text-[14px] font-semibold uppercase leading-4 tracking-[-0.02em] opacity-70">
      {label}
    </span>
  );

  const classes = `group inline-flex items-center gap-4 ${
    disabled ? "pointer-events-none opacity-40" : "cursor-pointer"
  } ${className}`;

  const content =
    direction === "left" ? (
      <>
        {icon}
        {text}
      </>
    ) : (
      <>
        {text}
        {icon}
      </>
    );

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} {...rest}>
      {content}
    </button>
  );
}