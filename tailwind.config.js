/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Chess board colors
        'chess-light': '#f0d9b5',
        'chess-dark': '#b58863',
        'chess-highlight': 'rgba(255, 255, 0, 0.5)',
        'chess-valid-move': 'rgba(0, 128, 0, 0.4)',
        'chess-last-move': 'rgba(155, 199, 232, 0.6)',
        'chess-check': 'rgba(255, 0, 0, 0.4)',

        // Theme colors - Light
        'light-primary': '#f8fafc',
        'light-secondary': '#e2e8f0',
        'light-accent': '#3b82f6',
        'light-text': '#1e293b',

        // Theme colors - Dark
        'dark-primary': '#1e293b',
        'dark-secondary': '#334155',
        'dark-accent': '#60a5fa',
        'dark-text': '#f1f5f9',

        // Theme colors - Wood
        'wood-light': '#e7cfa9',
        'wood-dark': '#8b5a2b',
        'wood-border': '#4e2e0e',
        'wood-text': '#4b3621',

        // App UI colors
        'sidebar-bg': '#312e2b',
        'sidebar-hover': '#3e3b38',
        'sidebar-active': '#4a4745',
      },
      boxShadow: {
        piece: '0 2px 5px rgba(0, 0, 0, 0.5)',
        board: '0 8px 16px rgba(0, 0, 0, 0.2)',
      },
      animation: {
        move: 'move 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-in',
        'bounce-piece': 'bouncePiece 0.5s ease-in-out',
        'slide-in': 'slideIn 0.4s ease-out',
        'pulse-once': 'pulse 1s ease-in-out 1',
      },
      keyframes: {
        move: {
          '0%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bouncePiece: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
      backgroundImage: {
        'wood-pattern': "url('/src/assets/themes/wood-pattern.jpg')",
      },
    },
  },
  plugins: [],
};
