import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#faf6ef",
          100: "#f1e5d3",
          200: "#e6d3b0"
        },
        lagoon: {
          50: "#effcf9",
          100: "#d3f6ee",
          200: "#a8eadb",
          400: "#4cb8a6",
          500: "#1d8f82",
          700: "#0f5b5c"
        },
        coral: {
          100: "#ffe3d4",
          300: "#ffb38d",
          500: "#ff7a45"
        },
        ink: {
          900: "#17212f"
        }
      },
      boxShadow: {
        glow: "0 18px 45px rgba(23, 33, 47, 0.12)",
        soft: "0 10px 25px rgba(18, 53, 61, 0.08)"
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(circle at top left, rgba(76,184,166,0.24), transparent 38%), radial-gradient(circle at bottom right, rgba(255,122,69,0.18), transparent 30%)"
      },
      fontFamily: {
        display: ["Avenir Next", "Trebuchet MS", "PingFang SC", "sans-serif"],
        body: ["Segoe UI", "PingFang SC", "Hiragino Sans GB", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

