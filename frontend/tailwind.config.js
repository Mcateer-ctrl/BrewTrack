/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: 'oklch(97% 0 0)',
        surf: 'oklch(94% 0 0)',
        mist: 'oklch(88% 0.003 80)',
        ash: 'oklch(50% 0 0)',
        charcoal: 'oklch(25% 0 0)',
        ink: 'oklch(10% 0 0)',
        'cream-dark': 'oklch(12% 0.003 80)',
        'surf-dark': 'oklch(15% 0.003 80)',
        'mist-dark': 'oklch(22% 0.003 80)',
        'ash-dark': 'oklch(55% 0 0)',
        'charcoal-dark': 'oklch(78% 0 0)',
        'ink-dark': 'oklch(88% 0 0)',
        brew: {
          50: 'oklch(95% 0.03 80)',
          100: 'oklch(90% 0.06 80)',
          200: 'oklch(82% 0.10 80)',
          600: 'oklch(55% 0.18 80)',
          700: 'oklch(45% 0.18 80)',
          800: 'oklch(35% 0.14 80)',
          900: 'oklch(25% 0.10 80)',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        serif: ['DM Serif Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
