import React from "react";

const Button = ({
  children,
  variant = "primary",
  className = "",
  ...props
}) => {
  const variants = {
    primary: "bg-vpay-primary text-white hover:bg-blue-700 shadow-md",
    telebirr: "bg-telebirr text-white hover:bg-telebirr-dark shadow-md",
    cbe: "bg-cbe text-white hover:bg-cbe-dark shadow-md",
    outline: "border-2 border-gray-200 text-gray-600 hover:bg-gray-50",
    ghost: "text-gray-500 hover:bg-gray-100",
  };

  return (
    <button
      className={`px-6 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
