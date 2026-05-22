/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '15%': { transform: 'translateX(-10px)' },
          '30%': { transform: 'translateX(10px)' },
          '45%': { transform: 'translateX(-8px)' },
          '60%': { transform: 'translateX(8px)' },
          '75%': { transform: 'translateX(-4px)' },
        },
        'flash-green': {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgba(34,197,94,0.25)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        'fade-scale-in': {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'neon-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.65' },
        },
      },
      animation: {
        shake: 'shake 0.45s ease-in-out',
        'flash-green': 'flash-green 0.4s ease-in-out',
        'slide-in-right': 'slide-in-right 0.28s ease-out',
        'fade-scale-in': 'fade-scale-in 0.35s ease-out',
        'neon-pulse': 'neon-pulse 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
