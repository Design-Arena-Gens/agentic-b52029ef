import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#111827',
          50: '#f5f6f7',
          100: '#e6e7eb',
          200: '#c9cbd4',
          300: '#a5aab8',
          400: '#7b8497',
          500: '#5f6980',
          600: '#4a5365',
          700: '#3b4251',
          800: '#2e3340',
          900: '#111827',
        },
      },
    },
  },
  plugins: [],
}
export default config
