import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Fredoka', 'Nunito', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        paper: { DEFAULT: "#faf7f2", sunken: "#f3eee6" },
        ink: { DEFAULT: "#14181f", soft: "#2c3340", muted: "#5b6472" },
        line: "#e7e2d9",
        teknik: { DEFAULT: "#16a34a", deep: "#15773c", wash: "#dfedde" },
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
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        game: {
          bg: "hsl(var(--game-bg))",
          surface: "hsl(var(--game-surface))",
          grid: "hsl(var(--game-grid))",
          accent: "hsl(var(--game-accent))",
          metal: "hsl(var(--game-metal))",
          "metal-light": "hsl(var(--game-metal-light))",
          "metal-dark": "hsl(var(--game-metal-dark))",
          success: "hsl(var(--game-success))",
          warning: "hsl(var(--game-warning))",
        },
      },
      borderRadius: {
        card: "24px",
        btn: "16px",
        pill: "999px",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        skol1: "0 1px 2px rgb(20 24 31 / 0.06)",
        skol2: "0 10px 30px -14px rgb(20 24 31 / 0.28)",
        press: "inset 0 2px 6px rgb(20 24 31 / 0.12)",
      },
      minWidth: { tap: "52px" },
      minHeight: { tap: "52px" },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
