/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        night: "#0a0908",
        coal: "#100f0d",
        smoke: "#1a1814",
        gold: {
          DEFAULT: "#C9A24B",
          light: "#E8D29A",
          deep: "#8A6A22",
        },
        cream: "#E6DCC6",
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
