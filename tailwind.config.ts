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
        canvas: '#F3F0E7',
        paper: '#FFFDF8',
        line: '#DDE0D6',
        ink: {
          DEFAULT: '#19211B',
          muted: '#68736B',
        },
        forest: {
          50: '#ECF7F1',
          100: '#D7EFE3',
          500: '#238768',
          600: '#17785B',
          700: '#0F6048',
          900: '#09372B',
        },
        lime: {
          100: '#F0F8CC',
          200: '#E7F5A7',
          300: '#D9F17C',
          400: '#CBE95A',
        },
        coral: '#EF6A4B',
      },
      fontFamily: {
        sans: [
          'Aptos',
          'Segoe UI Variable',
          'Segoe UI',
          'Helvetica Neue',
          'sans-serif',
        ],
        display: [
          'Aptos Display',
          'Segoe UI Variable Display',
          'Segoe UI',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      boxShadow: {
        workspace:
          '0 32px 80px -24px rgba(25, 33, 27, 0.25), 0 4px 18px -8px rgba(25, 33, 27, 0.12)',
        float: '0 18px 40px -20px rgba(9, 55, 43, 0.45)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -12px, 0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 600ms cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
export default config
