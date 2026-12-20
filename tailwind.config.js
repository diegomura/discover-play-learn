/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        blue: 'var(--blue)',
        'blue-soft': 'var(--blue-soft)',
        'blue-mid': 'var(--blue-mid)',
        warm: 'var(--warm)',
      },
      fontFamily: {
        mono: ['"Geist Mono Variable"', 'ui-monospace', 'monospace'],
        sans: ['"IBM Plex Sans Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
