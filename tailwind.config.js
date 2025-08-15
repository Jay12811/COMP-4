/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ink': '#0a0d12',
        'panel': '#0f141b',
        'muted': '#a6b0c3',
        'brand': '#8b5cf6',
        'brand-2': '#22d3ee'
      },
      boxShadow: {
        'soft': '0 10px 30px rgba(0,0,0,0.35)',
      },
      borderRadius: {
        '2xl': '1.1rem'
      }
    },
  },
  plugins: [],
};
