/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vyora: {
          bg: 'var(--vyora-bg, #070708)',
          surface: '#101113',
          surfaceElevated: '#16181C',
          border: '#23262C',
          accent: 'var(--vyora-accent, #C5FF3D)',
          text: 'var(--vyora-text, #F2F2ED)',
          muted: 'var(--vyora-muted, #94969C)',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
