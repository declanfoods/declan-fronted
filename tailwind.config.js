/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2D8E2D",
        "primary-dark": "#066038",
        "primary-deep": "#34602B",
        "primary-bright": "#6DBE47",
        "primary-olive": "#808847",
        accent: "#D07F2E",

        /*
         * v2 design tokens (Favour's design system). Merged alongside the
         * existing `primary` scale, which is left untouched.
         * Without these, every v2 screen renders unstyled: no colour, no
         * radius, no shadow.
         */
        brand: {
          DEFAULT: '#006C10',
          hover: '#005A0D',
          press: '#004809',
          tint: '#EAF3E6',
          bright: '#248626',
          glow: '#96F98A',
        },
        ink: {
          DEFAULT: '#191C19',
          soft: '#3F4A3C',
          muted: '#6F7A6A',
          inverse: '#FFFFFF',
        },
        surface: {
          DEFAULT: '#F8FAF4',
          raised: '#FFFFFF',
          sunken: '#F3F4EF',
          muted: '#EDEEE9',
        },
        line: { DEFAULT: '#E1E3DE', soft: '#DDE1DD', strong: '#E7E9E3' },
        warn: { DEFAULT: '#8E4E00', soft: '#FEA450' },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Plus Jakarta Sans", "sans-serif"],
      },
      borderRadius: {
        card: '8px',
        panel: '8px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.05)',
        header: '0 1px 8px rgba(0,0,0,0.04)',
        nav: '0 -1px 8px rgba(0,0,0,0.04)',
        sheet: '0 -8px 30px rgba(0,0,0,0.18)',
      },
    },
  },
  plugins: [],
};