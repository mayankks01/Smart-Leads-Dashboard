import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#081120',
          900: '#101a2f',
          800: '#18253f',
        },
        brand: {
          50: '#eef5ff',
          100: '#dce9ff',
          400: '#4b82ff',
          500: '#2f6bff',
          600: '#1f54e6',
        },
      },
      boxShadow: {
        glow: '0 12px 40px rgba(47, 107, 255, 0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
