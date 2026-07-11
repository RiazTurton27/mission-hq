/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0A0B0D',
        surface: '#131519',
        elevated: '#1B1E24',
        overlay: '#22262E',
        hairline: '#262A31',
        'hairline-strong': '#33383F',
        ink: {
          primary: '#E8E9EC',
          secondary: '#9CA1AC',
          tertiary: '#6B7280',
        },
        beacon: '#7C5CFF',
        'beacon-dim': '#5B3FD6',
        status: {
          passed: '#34D399',
          running: '#38BDF8',
          failed: '#EF4444',
          blocked: '#FB923C',
          stale: '#C9A227',
          unknown: '#71717A',
        },
        project: {
          cyan: '#22D3EE',
          pink: '#F472B6',
          teal: '#2DD4BF',
          fuchsia: '#E879F9',
          lime: '#84CC16',
          periwinkle: '#A5B4FC',
        },
      },
      fontFamily: {
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        micro: ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.02em' }],
      },
      borderRadius: {
        panel: '6px',
        chip: '4px',
      },
      boxShadow: {
        drawer: '-8px 0 24px rgba(0,0,0,0.45)',
        'beacon-glow': '0 0 0 3px rgba(124,92,255,0.25)',
      },
      keyframes: {
        'beacon-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.55', transform: 'scale(1.15)' },
        },
        'beacon-spin': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'beacon-pulse': 'beacon-pulse 1.6s ease-in-out infinite',
        'beacon-spin': 'beacon-spin 1.2s linear infinite',
      },
    },
  },
  plugins: [],
}
