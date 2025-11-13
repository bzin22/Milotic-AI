import type { Config } from 'tailwindcss'
import animatePlugin from 'tailwindcss-animate'

const config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Montserrat', 'ui-sans-serif', 'system-ui'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        charcoal: '#111112',
        graphite: '#1A1A1E',
        tangerine: '#FFB347',
        amber: '#FF9D15',
      },
    },
  },
  plugins: [animatePlugin],
} satisfies Config

export default config
