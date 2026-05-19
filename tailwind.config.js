/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#09090B',
          secondary: '#111113',
          elevated: '#18181B'
        },
        accent: {
          primary: '#22C55E',
          secondary: '#3B82F6'
        },
        text: {
          primary: '#FAFAFA',
          secondary: '#A1A1AA'
        },
        border: {
          DEFAULT: '#27272A',
          subtle: '#1F1F23'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        tamil: ['Noto Sans Tamil', 'Inter', 'sans-serif']
      },
      borderRadius: {
        card: '16px'
      },
      boxShadow: {
        soft: '0 1px 3px rgba(0, 0, 0, 0.1)',
        elevated: '0 4px 20px -2px rgba(0, 0, 0, 0.15)'
      }
    },
  },
  plugins: [],
}
