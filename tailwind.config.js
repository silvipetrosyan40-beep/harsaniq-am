    /** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', '"Noto Serif Armenian"', 'serif'],
        sans: ['Inter', '"Noto Sans Armenian"', 'sans-serif'],
      },
      colors: {
        gold: {
          50: '#FBF7EE',
          100: '#F5EBD4',
          200: '#EAD39E',
          300: '#DEB967',
          400: '#D29E38',
          500: '#B88224',
          600: '#94661B',
          700: '#714B14',
          800: '#4F330D',
          900: '#332008',
        },
        wedding: {
          cream: '#FAF6F0',
          blush: '#F7EBE6',
          dark: '#3A2E2B',
          gold: '#C5A059',
          terracotta: '#A85A44',
        }
      }
    },
  },
  plugins: [],
}