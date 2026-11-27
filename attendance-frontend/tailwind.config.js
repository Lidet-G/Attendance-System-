/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        ink: '#0F172A',
        muted: '#475569',
        line: '#E2E8F0',
        // One accent: academic indigo. Used only for primary actions, active nav and focus rings.
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '"Noto Sans Ethiopic"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'sans-serif',
        ],
      },
      boxShadow: {
        hairline: '0 1px 0 0 rgb(15 23 42 / 0.04)',
        pop: '0 8px 24px -8px rgb(15 23 42 / 0.18)',
      },
    },
  },
  plugins: [],
};
