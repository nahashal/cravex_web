/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        biscuit: {
          50: '#FAF8F5',
          100: '#F5F1E8',
          200: '#ECE5D6',
          300: '#DDD2BE',
          400: '#CBBBA0',
          500: '#B6A382',
          card: '#FBF9F4',
          bg: '#F5F1E8'
        },
        olive: {
          50: '#F4F6F4',
          100: '#E3E8E3',
          200: '#C4D1C5',
          300: '#9FB2A1',
          400: '#768F78',
          500: '#556F57',
          600: '#425844',
          700: '#344636',
          800: '#28362A',
          900: '#1C261D',
          950: '#121A13',
          accent: '#4B624D'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif']
      }
    },
  },
  plugins: [],
}
