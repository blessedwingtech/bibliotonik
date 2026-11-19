import React from "react";
import clsx from "clsx";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "neutral" | "danger" | "outline";
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "default",
  children,
  ...props
}) => {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border",
        {
          "bg-brand-50 text-brand-900 border-brand-200": variant === "default",
          "bg-emerald-50 text-emerald-800 border-emerald-200":
            variant === "success",
          "bg-amber-50 text-amber-900 border-amber-200": variant === "warning",
          "bg-slate-50 text-slate-700 border-slate-200": variant === "neutral",
          "bg-red-50 text-red-800 border-red-200": variant === "danger",
          "bg-transparent text-slate-700 border-slate-300": variant === "outline",
        },
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
};
