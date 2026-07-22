/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf2f8',
          100: '#fce7f3',
          500: '#ec4899',
          600: '#db2777',
          700: '#be185d',
        },
        dark: {
          bg: '#121212',
          panel: '#1E1E1E',
          border: '#2A2A2A',
          hover: '#2D2D2D'
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}