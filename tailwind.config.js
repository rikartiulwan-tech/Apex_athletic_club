/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0D10",
        charcoal: "#14181F",
        "charcoal-elevated": "#191E27",
        borderline: "#232933",
        ivory: "#F5F3EE",
        muted: "#9AA3B2",
        gold: "#E5B84B",
        "gold-hover": "#F0C968",
        emerald: {
          DEFAULT: "#10B981",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 24px 64px -24px rgba(0, 0, 0, 0.75)",
        gold: "0 10px 30px -10px rgba(229, 184, 75, 0.35)",
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 20px 50px -28px rgba(0,0,0,0.8)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #F0C968 0%, #E5B84B 55%, #C99A2E 100%)",
      },
    },
  },
  plugins: [],
};
