/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Cardo', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          dark: '#0b0b0b',
          green: '#39b54a',
          'green-whatsapp': '#25d366',
          offer: {
            orange: '#ff6900',
            red: '#ec1c40',
            yellow: '#fcb900',
          },
        },
        neutral: {
          100: '#ffffff',
          200: '#E3E3E3',
          300: '#c2cbd2',
          400: '#cccccc',
          500: '#69727d',
          900: '#1f1f1f',
          950: '#0b0b0b',
        },
      },
      borderRadius: {
        DEFAULT: '9999px',
      },
    },
  },
  plugins: [],
}
