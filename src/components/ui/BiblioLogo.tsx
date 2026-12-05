import React from "react";
import clsx from "clsx";

interface BiblioLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const BiblioLogo: React.FC<BiblioLogoProps> = ({
  size = "md",
  className,
}) => {
  const sizeClass =
    size === "sm"
      ? "w-8 h-8"
      : size === "lg"
        ? "w-12 h-12"
        : "w-9 h-9";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={clsx(sizeClass, "shrink-0 drop-shadow-xs", className)}
    >
      <rect width="40" height="40" rx="10" fill="#102538" />
      <rect x="9.5" y="8.5" width="4.8" height="23" rx="2.4" fill="#FFFFFF" />
      <path
        d="M16.5 8.5H23.2C26.7 8.5 29.2 10.7 29.2 13.7C29.2 16.7 26.7 18.9 23.2 18.9H16.5V8.5Z"
        fill="#E0634B"
      />
      <path
        d="M16.5 21.1H24.2C27.9 21.1 30.5 23.4 30.5 26.3C30.5 29.3 27.9 31.5 24.2 31.5H16.5V21.1Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
