import React from "react";
import clsx from "clsx";

interface SpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export function Spinner({ size = "md", className, label }: SpinnerProps) {
  const sizeClasses = {
    xs: "w-3 h-3 border",
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-8 h-8 border-[3px]",
  };

  return (
    <span role="status" className={clsx("inline-flex items-center gap-2", className)}>
      <span
        className={clsx(
          "rounded-full border-current border-t-transparent animate-spin",
          sizeClasses[size],
        )}
        aria-hidden="true"
      />
      {label && <span className="text-sm text-slate-500">{label}</span>}
      <span className="sr-only">{label ?? "Chargement…"}</span>
    </span>
  );
}
