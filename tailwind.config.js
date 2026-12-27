/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#dce6f0',
          200: '#b8cde0',
          300: '#89abc9',
          400: '#5580ad',
          500: '#35608f',
          600: '#244771',
          700: '#1a3658',
          800: '#11253f',
          900: '#0a182b',
          950: '#060f1c',
        },
        teal: {
          50: '#eefafa',
          100: '#d4f2f1',
          200: '#aee5e3',
          300: '#76d0ce',
          400: '#3cb4b2',
          500: '#1d9897',
          600: '#14797b',
          700: '#146164',
          800: '#144d50',
          900: '#144144',
        },
        surface: {
          DEFAULT: '#f8fafc',
          warm: '#faf9f7',
          muted: '#f1f5f9',
          card: '#ffffff',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(10, 24, 43, 0.08)',
        elevated: '0 20px 50px -18px rgba(10, 24, 43, 0.14)',
        portrait: '0 30px 70px -20px rgba(10, 24, 43, 0.22)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
