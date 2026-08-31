import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
      colors: {
        'primary-brand':       'rgb(var(--color-primary-brand) / <alpha-value>)',
        'primary-brand-hover': 'rgb(var(--color-primary-brand-hover) / <alpha-value>)',
        'brand-orange':        '#DF4C27',
        'accent-violet':       '#8B5CF6',
        'accent-green':        '#22c55e',
      },
      textShadow: {
        sm:     '0 1px 8px rgba(1,1,1,0.45)',
        DEFAULT:'0 1px 10px rgba(1,1,1,0.5)',
        emboss: '0 2px 16px rgba(1,1,1,0.55), 0 1px 3px rgba(1,1,1,0.4)',
      },
    },
  },
  plugins: [
    plugin(function ({ matchUtilities, theme }) {
      matchUtilities(
        { 'text-shadow': value => ({ textShadow: value }) },
        { values: theme('textShadow') }
      )
    }),
  ],
}
