/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        night: "#060606",
        coal: "#0e0d0b",
        smoke: "#1a1814",
        gold: {
          DEFAULT: "#C9A24B",
          light: "#EBD497",
          deep: "#8A6A22",
        },
        cream: "#EFE6D2",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Jost", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        wider2: "0.22em",
      },
    },
  },
  plugins: [],
};
