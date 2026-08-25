/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FAFAF8',
        ink: '#1B1F23',
        'deep-teal': '#0F6B66',
        'slate-indigo': '#3B4B6B',
        'signal-amber': '#C97A2B',
        'rust-red': '#B04632',
        'deep-teal-light': '#E8F5F4',
        'slate-indigo-light': '#E8ECF1',
        'signal-amber-light': '#FDF3E7',
        'rust-red-light': '#F9EDEB',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
