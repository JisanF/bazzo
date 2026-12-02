/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111111',
        flame: {
          50: '#FFF3EB',
          100: '#FFE4D1',
          200: '#FECCAA',
          300: '#FDA873',
          400: '#FB7C3C',
          500: '#F96A1F',
          600: '#EC5A0D',
          700: '#C93F08',
          800: '#9F3310',
          900: '#802D10',
        },
        mint: {
          500: '#00C853',
          600: '#00A844',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        '8xl': '90rem',
      },
    },
  },
  plugins: [],
};
