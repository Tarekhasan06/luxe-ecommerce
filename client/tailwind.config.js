/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#f7f9f7',
          900: '#ffffff',
          850: '#ffffff',
          800: '#edf3f2',
          700: '#ccdad7',
          600: '#a9bcb9',
          500: '#5a706c',
          400: '#496360',
          300: '#365651',
          200: '#224943',
          100: '#183c38',
          50: '#0b302f',
        },
        gold: {
          50: '#fdf8ed',
          100: '#f9edcf',
          200: '#b5efeb',
          300: '#006b70',
          400: '#00757c',
          500: '#00585e',
          600: '#a66e1d',
          700: '#84531c',
          800: '#6c441d',
          900: '#5c3a1d',
        },
        accent: {
          50: '#edf8f6',
          100: '#d3efe9',
          200: '#a7dfd4',
          300: '#71c9b9',
          400: '#43ab9b',
          500: '#2b8f80',
          600: '#217268',
          700: '#1e5c55',
          800: '#1c4a46',
          900: '#193e3b',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(10,101,95,0.15), 0 8px 30px -4px rgba(15,70,64,0.09)',
        card: '0 2px 10px -2px rgba(15,70,64,0.04), 0 10px 40px -10px rgba(15,70,64,0.09)',
        lift: '0 20px 60px -15px rgba(15,70,64,0.12)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #00696c 0%, #00585e 100%)',
        'mesh-dark':
          'radial-gradient(at 20% 0%, rgba(201,141,37,0.12) 0, transparent 50%), radial-gradient(at 80% 0%, rgba(43,143,128,0.12) 0, transparent 50%), radial-gradient(at 50% 100%, rgba(201,141,37,0.08) 0, transparent 50%)',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(16px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      container: {
        center: true,
        padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      },
    },
  },
  plugins: [],
};
