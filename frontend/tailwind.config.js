/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18202f",
        line: "#d8dee8",
        brand: "#0f766e",
        alert: "#b91c1c"
      }
    }
  },
  plugins: []
};
