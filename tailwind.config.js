/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Ethiopian Fintech Brand Colors
        telebirr: {
          DEFAULT: "#E61D8C",
          dark: "#c41877",
          light: "#fce8f3",
        },
        cbe: {
          DEFAULT: "#00339B",
          dark: "#002675",
          light: "#e6ebf5",
        },
        // General UI Colors
        vpay: {
          primary: "#2563EB",
          success: "#10B981",
          background: "#F9FAFB",
        },
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
