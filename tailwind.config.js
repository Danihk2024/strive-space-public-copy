// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: { 
      keyframes: { 
        "star-border": { 
          "0%": { transform: "rotate(0deg)" }, 
          "100%": { transform: "rotate(360deg)" }, 
        }, 
      }, 
      animation: { 
        "star-border": "star-border 4s linear infinite",
      },
    },
  },
  plugins: [],
  darkMode: "class",
};