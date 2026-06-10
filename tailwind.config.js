/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./client/src/**/*.{tsx,ts,html}', './client/index.html'],
  theme: { extend: {} },
  plugins: [require('@tailwindcss/typography')],
}
