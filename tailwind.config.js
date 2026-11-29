/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        ink: '#0d0f11',
        steel: { DEFAULT: '#d5dbe0', dark: '#2a2f34' },
        night: { DEFAULT: '#16191c', panel: '#1f2327' },
        alarm: { DEFAULT: '#d81f15', light: '#ff5145' },
        income: { DEFAULT: '#0b6e45', light: '#41c98a' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Inter Tight"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
