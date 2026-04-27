/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          start: '#6366F1',
          end: '#8B5CF6'
        },
        success: '#16A34A',
        warning: '#CA8A04',
        error: '#DC2626',
        bgLight: '#F9FAFB',
        cardLight: '#FFFFFF',
        textPrimary: '#111827',
        textSecondary: '#6B7280'
      }
    },
  },
  plugins: [],
}
