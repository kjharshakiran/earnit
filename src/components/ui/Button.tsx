import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "danger" | "ghost";
type Tone = "parent" | "kid";

const PRIMARY_TONE: Record<Tone, string> = {
  parent: "bg-indigo-600 hover:bg-indigo-700",
  kid: "bg-amber-500 hover:bg-amber-600",
};

const VARIANT: Record<Variant, (tone: Tone) => string> = {
  primary: (tone) => `${PRIMARY_TONE[tone]} text-white`,
  danger: () => "text-red-500 hover:text-red-700",
  ghost: () => "text-slate-500 hover:bg-slate-100",
};

export function Button({
  variant = "primary",
  tone = "parent",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; tone?: Tone }) {
  const base =
    variant === "primary"
      ? "rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-40"
      : "rounded-lg px-2 py-1 text-xs font-medium";

  return (
    <button className={`${base} ${VARIANT[variant](tone)} ${className}`} {...props}>
      {children}
    </button>
  );
}
