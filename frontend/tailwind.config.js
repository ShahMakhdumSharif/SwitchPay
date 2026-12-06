/** @type {import('tailwindcss').Config} */

// SwitchPay design tokens.
// `slate` is remapped to a warm neutral and `indigo` to ink, so every screen
// that already uses those class names picks up the new look without a rewrite.
const neutral = {
  50: "#F7F6F3",
  100: "#EFEEEA",
  200: "#E4E2DC",
  300: "#D0CDC5",
  400: "#A3A097",
  500: "#76736B",
  600: "#58564F",
  700: "#3E3C37",
  800: "#282724",
  900: "#171614",
  950: "#0D0D0C",
};

const ink = {
  50: "#F3F3F1",
  100: "#E8E7E3",
  200: "#D3D2CC",
  300: "#ABA9A2",
  400: "#6F6D67",
  500: "#2B2A27",
  600: "#151514",
  700: "#33322F",
  800: "#0B0B0A",
  900: "#050505",
  950: "#000000",
};

// Brand accent. Used sparingly: logo, live indicators, highlights on dark.
const signal = {
  50: "#ECFDF5",
  100: "#D2FBE7",
  200: "#A6F5D0",
  300: "#6FEDB3",
  400: "#38E297",
  500: "#14C97F",
  600: "#0BA368",
  700: "#0B8055",
  800: "#0D6546",
  900: "#0C533B",
};

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        slate: neutral,
        indigo: ink,
        ink,
        signal,
        paper: "#F7F6F3",
        sand: "#EDEAE1",
        forest: {
          600: "#1F6B4F",
          700: "#175A42",
          800: "#124A36",
          900: "#0E3B2C",
          950: "#092A1F",
        },
        lime: {
          200: "#E4F7B5",
          300: "#D2F38A",
          400: "#BFEA5E",
        },
        night: "#0A0A0B",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Inter Tight Variable"', '"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.045em",
        tighter: "-0.03em",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(13,13,12,0.04), 0 8px 24px -12px rgba(13,13,12,0.10)",
        lift: "0 1px 2px rgba(13,13,12,0.05), 0 24px 48px -20px rgba(13,13,12,0.22)",
        ring: "0 0 0 1px rgba(13,13,12,0.06)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "page-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        pulse2: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "page-in": "page-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "pop-in": "pop-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both",
        marquee: "marquee 40s linear infinite",
        "pulse-slow": "pulse2 2.4s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
