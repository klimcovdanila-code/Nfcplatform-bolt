/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        ink: {
          50: '#f7f7f8',
          100: '#eeeef0',
          200: '#d9dade',
          300: '#b9bbc4',
          400: '#8f929f',
          500: '#71747f',
          600: '#585b66',
          700: '#454750',
          800: '#2a2c34',
          900: '#181920',
          950: '#0e0f13',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,15,19,0.05), 0 8px 24px -8px rgba(14,15,19,0.08)',
        pop: '0 24px 48px -16px rgba(14,15,19,0.25)',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        fadeIn: 'fadeIn .25s ease-out',
        slideUp: 'slideUp .35s cubic-bezier(.16,1,.3,1)',
      },
    },
  },
  plugins: [],
};
