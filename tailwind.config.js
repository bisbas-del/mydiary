/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // 라이트 모드 고정 (html에 .dark 없음)
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'SF Pro Display', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'ios': '1rem',
        'ios-lg': '1.25rem',
        'ios-xl': '1.5rem',
      },
      boxShadow: {
        'ios': '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)',
        'ios-lg': '0 4px 6px -1px rgba(0,0,0,0.07), 0 10px 20px -5px rgba(0,0,0,0.08)',
      },
      backdropBlur: {
        'ios': '20px',
        'ios-lg': '40px',
      },
    },
  },
  plugins: [],
}
