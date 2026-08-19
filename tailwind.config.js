/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Google-style neutral surface scale
        surface: "#FFFFFF",
        surfacealt: "#F8F9FA",
        surfacesunken: "#F1F3F4",
        outline: "#E8EAED",
        outlinestrong: "#DADCE0",
        ink: "#202124",
        subtle: "#5F6368",
        faint: "#80868B",

        // Google brand accent colors, used deliberately (not decoratively)
        blue: "#4285F4",
        bluedeep: "#1A73E8",
        bluesoft: "#E8F0FE",
        green: "#34A853",
        greensoft: "#E6F4EA",
        yellow: "#FBBC05",
        yellowsoft: "#FEF7E0",
        red: "#EA4335",
        redsoft: "#FCE8E6",

        // Brand gradient stops sampled from the Hi Anon mark
        brandblue: "#2F8CF4",
        brandpurple: "#8B4FE8",
        brandpink: "#E23FA8",
      },
      fontFamily: {
        display: ["'Manrope'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(60,64,67,0.08), 0 1px 3px 1px rgba(60,64,67,0.08)",
        elevated: "0 1px 3px 0 rgba(60,64,67,0.12), 0 4px 12px 2px rgba(60,64,67,0.10)",
        pop: "0 2px 6px 2px rgba(60,64,67,0.15), 0 1px 2px 0 rgba(60,64,67,0.25)",
      },
      keyframes: {
        spin4: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulse2: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.45 },
        },
        pop: {
          "0%": { opacity: 0, transform: "scale(0.96)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        floatup: {
          "0%": { opacity: 0, transform: "translateY(8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        spin4: "spin4 1.1s linear infinite",
        pulse2: "pulse2 1.6s ease-in-out infinite",
        pop: "pop 0.22s cubic-bezier(0.2,0.9,0.3,1)",
        floatup: "floatup 0.22s ease-out",
        bob: "bob 3.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
