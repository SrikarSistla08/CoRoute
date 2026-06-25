import type { Config } from 'tailwindcss'

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e5ff',
          200: '#bcd2ff',
          300: '#8eb5ff',
          400: '#598eff',
          500: '#3366ff',
          600: '#1a45f5',
          700: '#1334e1',
          800: '#162bb6',
          900: '#182a8f',
          950: '#131c57',
        },
        surface: {
          50: '#faf8f5',
          100: '#f0ede8',
          200: '#ded9d0',
          300: '#c8bfb2',
          400: '#b0a493',
          500: '#9d8f7c',
          600: '#8f806c',
          700: '#786b5a',
          800: '#63584b',
          900: '#524940',
          950: '#2c2621',
        }
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      }
    }
  },
  plugins: []
}

export default config
