/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#143D2B', dark: '#0C2A1D', light: '#1F5A41' },
        cream: '#FAF6EC',
        paper: '#FFFDF8',
        clay: { DEFAULT: '#D9772B', dark: '#B85F1B', light: '#F3E2D0' },
        sage: '#8FAE8B',
        ink: '#1E2A22',
        muted: '#5F6F63',
        sand: '#EFE7D6',
        line: '#E4DCCB',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(20, 61, 43, 0.18)',
        card: '0 2px 14px rgba(20, 61, 43, 0.06)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
