/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#7dd3fc",
        secondary: "#88b4cc",
        tertiary: "#c8a0f0",
        background: "#0a0e1a",
        surface: "#0f1524",
        "on-surface": "#e0e8f0",
        "on-surface-variant": "#a0b4c4",
      },
      fontFamily: {
        body: ["Inter", "sans-serif"],
        display: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
