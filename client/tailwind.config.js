/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Sora"', 'system-ui', 'sans-serif'],
      },
      colors: {
        orange: {
          100: 'var(--orange-100)',
          500: 'var(--orange-500)',
          600: 'var(--orange-600)',
        },
        coral: {
          500: 'var(--coral-500)',
        },
        ink: {
          500: 'var(--ink-500)',
          900: 'var(--ink-900)',
        },
        veg: 'var(--veg)',
        nonveg: 'var(--nonveg)',
        success: 'var(--success)',
        warning: 'var(--warning)',
      },
    },
  },
  plugins: [],
};
