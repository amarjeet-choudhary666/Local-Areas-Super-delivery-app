/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        inter: ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],
        "inter-bold": ["Inter_700Bold"],
      },
      colors: {
        canvas: "#F5F6F2",
        surface: "#FFFFFF",
        ink: "#1C2924",
        muted: "#6E7973",
        line: "#E3E8E2",
        forest: "#183B32",
        leaf: "#426B53",
        sage: "#E9F0E7",
        sand: "#D2A45F",
        danger: "#B55249",
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
}