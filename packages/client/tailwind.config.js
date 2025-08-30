/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        'game-blue': '#1e40af',
        'game-purple': '#7c3aed',
        'game-gold': '#f59e0b',
        'game-red': '#dc2626',
      },
      animation: {
        'card-draw': 'cardDraw 0.5s ease-out',
        'card-play': 'cardPlay 0.8s ease-out',
        'damage-number': 'damageNumber 1s ease-out',
      },
      keyframes: {
        cardDraw: {
          '0%': {
            transform: 'translateX(-100px) rotate(-10deg)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateX(0) rotate(0)',
            opacity: '1',
          },
        },
        cardPlay: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '0' },
        },
        damageNumber: {
          '0%': {
            transform: 'translateY(0) scale(1)',
            opacity: '1',
          },
          '100%': {
            transform: 'translateY(-50px) scale(1.5)',
            opacity: '0',
          },
        },
      },
    },
  },
  plugins: [],
}