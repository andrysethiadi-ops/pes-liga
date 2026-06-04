/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Barlow Condensed', 'sans-serif'],
        body: ['Barlow', 'sans-serif'],
      },
      colors: {
        pitch: { 900: '#0a1f0e', 800: '#0f2d14', 700: '#15401c', 600: '#1c5626', 500: '#246b30', 400: '#2e8a3e', 300: '#3dab52', 200: '#69c87a', 100: '#a8e6b4', 50: '#e0f5e4' },
        gold: { 900: '#3d2a00', 800: '#5c3f00', 700: '#7a5500', 600: '#9e6e00', 500: '#c48a00', 400: '#e9a800', 300: '#ffbe1a', 200: '#ffcc55', 100: '#ffe099', 50: '#fff5d6' },
      }
    }
  },
  plugins: [],
}
