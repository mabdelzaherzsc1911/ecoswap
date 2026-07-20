/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#2f8f68",
        surface: "#f4f7fb",
      },
      boxShadow: {
        card: "0 10px 30px rgba(15, 23, 42, 0.08)",
        "card-lg": "0 18px 40px rgba(15, 23, 42, 0.12)",
        fab: "0 14px 30px rgba(47, 143, 104, 0.28)",
      },
    },
  },
  plugins: [],
}
