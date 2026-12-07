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
          50: '#e2f6d5',
          100: '#d3efc1',
          200: '#bce99f',
          300: '#9fe870',
          400: '#7bcf4c',
          500: '#163300',
          600: '#054d28',
          700: '#043f22',
          800: '#03351d',
          900: '#022c18',
          950: '#0e0f0c',
        },
        ink: {
          50: '#ffffff',
          100: '#e8ebe6',
          200: '#d4d9d1',
          300: '#aeb4ab',
          400: '#868685',
          500: '#6a6c6a',
          600: '#454745',
          700: '#303b2b',
          800: '#163300',
          900: '#163300',
          950: '#0e0f0c',
        },
      },
      boxShadow: {
        card: 'rgba(14, 15, 12, 0.12) 0px 0px 0px 1px',
        pop: 'rgba(0, 0, 0, 0.08) 0px 6px 20px 0px',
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
