/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Tight', 'Mori', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Inter Tight', 'Mori', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#191d19',
          100: '#242a23',
          200: '#dfffd1',
          300: '#abff84',
          400: '#0ae448',
          500: '#fffce1',
          600: '#fffce1',
          700: '#abff84',
          800: '#0ae448',
          900: '#054d28',
          950: '#0e100f',
        },
        ink: {
          50: '#0e100f',
          100: '#191919',
          200: '#42433d',
          300: '#7c7c6f',
          400: '#969586',
          500: '#b7b6a8',
          600: '#c9c7b8',
          700: '#e1ddc8',
          800: '#fffce1',
          900: '#fffce1',
          950: '#0e100f',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.18)',
        pop: '0 8px 24px rgba(0,0,0,.24)',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        fadeIn: 'fadeIn .2s cubic-bezier(.22,1,.36,1)',
        slideUp: 'slideUp .32s cubic-bezier(.22,1,.36,1)',
      },
    },
  },
  plugins: [],
};
