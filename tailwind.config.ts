import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: '#161b22',
        card: '#21262d',
        border: '#30363d',
        accent: {
          pr: '#8b5cf6',
          issue: '#22c55e',
          ci: '#3b82f6',
          mention: '#eab308',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
