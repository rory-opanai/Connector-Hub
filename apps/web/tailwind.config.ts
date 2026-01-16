import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui'],
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        ink: {
          50: '#f6f7fb',
          100: '#e7eaf3',
          200: '#c8d0e1',
          300: '#98a7c6',
          400: '#6b7ba5',
          500: '#4d5c86',
          600: '#3c4768',
          700: '#2b324b',
          800: '#1c2235',
          900: '#111626'
        }
      },
      boxShadow: {
        soft: '0 20px 40px -20px rgba(15, 23, 42, 0.25)'
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(circle at top left, rgba(14,165,233,0.25), transparent 60%), radial-gradient(circle at 20% 20%, rgba(59,130,246,0.12), transparent 55%)'
      }
    }
  },
  plugins: []
};

export default config;
