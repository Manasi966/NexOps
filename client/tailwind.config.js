/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { navy: { 900: '#0b1220', 800: '#111a2e', 700: '#1a2640' }, brand: { 500: '#2f6df6', 600: '#2459d6' } },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Segoe UI', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
