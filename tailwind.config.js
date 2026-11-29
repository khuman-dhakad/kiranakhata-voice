/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        highlightFlash: {
          '0%': { backgroundColor: 'rgb(167 243 208)', transform: 'scale(1.01)' },
          '100%': { backgroundColor: 'rgb(255 255 255)', transform: 'scale(1)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '70%': { transform: 'scale(1.3)', opacity: '0' },
          '100%': { transform: 'scale(1.3)', opacity: '0' },
        },
      },
      animation: {
        'highlight-flash': 'highlightFlash 1.5s ease-out',
        'pulse-ring': 'pulseRing 1.4s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
      },
    },
  },
  plugins: [],
};
