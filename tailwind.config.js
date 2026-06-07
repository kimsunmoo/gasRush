/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fuel: {
          high: '#22c55e',
          mid: '#eab308',
          low: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};
