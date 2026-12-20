/** @type {import('tailwindcss').Config} */
export default {
  content: ['./resources/js/**/*.{js,jsx}', './resources/views/**/*.blade.php'],
  theme: {
    extend: {
      colors: {
        primary: '#D82C2C',
        black: '#1A1A1A',
        white: '#FFFFFF',
        grey: '#A9B2B1',
        blue: '#0033A0',
        'light-grey': '#F2F2F2',
        border: '#E2E4E4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      letterSpacing: {
        tight: '-0.04em',
        tighter: '-0.06em',
        wide: '0.08em',
        wider: '0.12em',
      },
      maxWidth: {
        screen: '1280px',
      },
      borderRadius: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
