import React from "react";
import clsx from "clsx";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={clsx(
          "inline-flex items-center justify-center font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 disabled:opacity-50 disabled:pointer-events-none rounded-lg",
          {
            "bg-brand-900 text-white hover:bg-brand-800 active:bg-brand-950 shadow-sm border-l-[3px] border-l-coral-500":
              variant === "primary",
            "bg-paper-100 text-slate-800 hover:bg-paper-200 border border-paper-300":
              variant === "secondary",
            "border border-slate-300 bg-transparent text-slate-800 hover:bg-slate-50":
              variant === "outline",
            "bg-transparent text-slate-700 hover:bg-slate-100":
              variant === "ghost",
            "px-2.5 py-1 text-xs": size === "sm",
            "px-4 py-2 text-sm": size === "md",
            "px-5 py-2.5 text-base": size === "lg",
          },
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
