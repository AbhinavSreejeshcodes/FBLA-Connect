/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset')],
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d8ebff',
          500: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
      fontFamily: {
        urbanist: ['Urbanist_400Regular'],
        'urbanist-medium': ['Urbanist_500Medium'],
        'urbanist-semibold': ['Urbanist_600SemiBold'],
        'urbanist-bold': ['Urbanist_700Bold'],
        'urbanist-extrabold': ['Urbanist_800ExtraBold'],
      },
    },
  },
  plugins: [],
};
