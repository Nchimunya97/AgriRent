/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/components/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/lib/**/*.{js,ts}",
    "../../packages/ui/index.ts"
  ],
  theme: {
    extend: {
      colors: {
        // Shadcn CSS variable tokens
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // AgriRent design tokens
        agri: {
          green: "#2D5C40",
          forest: "#0F2418",
          sidebar: "#1A3328",
          amber: "#D4810A",
          canvas: "#F5F2EB",
          "card-border": "#E5E0D5",
          "muted-border": "#DDD8CE",
          success: "#22A55D",
          "soft-green": "#E8F3EC",
          warning: "#FEF3CD",
          error: "#C0391A",
          "text-primary": "#1A231E",
          "text-secondary": "#5C6B62",
          "text-muted": "#8A9E92",
        },
      },
      fontFamily: {
        sora: ["Sora", "sans-serif"],
        sans: ["DM Sans", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "16px",
        xl: "12px",
        base: "10px",
        badge: "8px",
      },
      keyframes: {
        "marquee-up": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
      },
      backgroundImage: {
        "hero-gradient": "radial-gradient(ellipse at center, #122A1C 0%, #071A0F 100%)",
        "nav-gradient": "linear-gradient(135deg, #0F2418 0%, #1A3328 100%)",
        "tractor-thumb": "linear-gradient(135deg, #122A1C, #2D6B45)",
        "harvester-thumb": "linear-gradient(135deg, #3D2800, #8B5A10)",
        "tiller-thumb": "linear-gradient(135deg, #152035, #2D4A7C)",
        "rotavator-thumb": "linear-gradient(135deg, #1A2E1A, #3D6B3D)",
      },
    },
  },
  plugins: [],
}
