/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', "cursive"],
        body: ['"DM Sans"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      colors: {
        bg: "#0a0a0a",
        surface: "#111111",
        raised: "#191919",
        border: "#222222",
        amber: {
          DEFAULT: "#f5a623",
          dim: "#c47d0e",
          glow: "rgba(245,166,35,0.12)",
        },
        muted: "#555555",
        text: {
          DEFAULT: "#e8e8e8",
          secondary: "#888888",
        },
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        blink: { "0%,100%": { opacity: 1 }, "50%": { opacity: 0 } },
        wave: { "0%,100%": { transform: "scaleY(0.3)" }, "50%": { transform: "scaleY(1)" } },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        glow: {
          "0%,100%": { boxShadow: "0 0 4px rgba(245,166,35,0.3)" },
          "50%": { boxShadow: "0 0 16px rgba(245,166,35,0.7)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.4s ease forwards",
        "fade-in": "fadeIn 0.3s ease forwards",
        blink: "blink 1.1s step-end infinite",
        "wave-1": "wave 1s 0s ease-in-out infinite",
        "wave-2": "wave 1s 0.15s ease-in-out infinite",
        "wave-3": "wave 1s 0.3s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
        glow: "glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
