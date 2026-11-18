import React from "react";
import clsx from "clsx";

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={clsx(
        "bg-white border border-slate-200 rounded p-5 shadow-xs hover:border-slate-300 transition-colors",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};
