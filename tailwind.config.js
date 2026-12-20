/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6F0',
        cream: '#F2EBE0',
        forest: '#1F3A2E',
        'forest-deep': '#14271F',
        sage: '#5E7B6A',
        'sage-soft': '#D7E2D9',
        amber: '#D98A4E',
        terracotta: '#C97A4A',
        ink: '#1F2421',
        'ink-soft': '#4F5953',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 14px 40px -12px rgba(31, 58, 46, 0.16)',
        card: '0 8px 28px -10px rgba(20, 39, 31, 0.12)',
      },
    },
  },
  plugins: [],
};
