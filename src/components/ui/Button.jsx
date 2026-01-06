import React from "react";
import clsx from "clsx";

const Button = ({
  children,
  className,
  variant = "primary",
  disabled,
  ...props
}) => {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-all focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-300",
    telebirr: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-300",
    outline: "border-2 border-gray-200 text-gray-800 hover:bg-gray-100",
  };

  return (
    <button
      disabled={disabled}
      className={clsx(base, variants[variant], "px-6 py-4", className)}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
