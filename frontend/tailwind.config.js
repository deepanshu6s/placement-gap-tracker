/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B1120',
          900: '#101828',
          800: '#1D2939',
          700: '#344054',
        },
        brand: {
          DEFAULT: '#6658E8',
          hover: '#5546D6',
          light: '#EEF0FF',
          violet: '#8875F6',
        },
        teal: {
          DEFAULT: '#12B891',
          dark: '#0E9374',
          light: '#E6F8F3',
        },
        amber: {
          DEFAULT: '#F4B45F',
          dark: '#D9923B',
          light: '#FEF6E9',
        },
        coral: {
          DEFAULT: '#E5484D',
          dark: '#C93439',
          light: '#FEECEE',
        },
        canvas: '#F5F7FC',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#172033',
          secondary: '#475467',
          muted: '#667085',
        },
        line: '#E5E9F2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 24, 40, 0.05), 0 1px 2px rgba(16, 24, 40, 0.03)',
        elevated: '0 12px 32px -4px rgba(16, 24, 40, 0.12), 0 4px 12px -2px rgba(16, 24, 40, 0.05)',
      },
    },
  },
  plugins: [],
};
