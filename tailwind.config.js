/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#5B4CE6',
        lavender: '#F7F6FC',
        rileks: '#10B981',
        waspada: '#F59E0B',
        stres: '#EF4444',
      },
    },
  },
  plugins: [],
};
