/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--color-ink)',
        teal: {
          DEFAULT: 'var(--color-teal)',
          soft: 'var(--color-teal-soft)',
        },
        sand: 'var(--color-sand)',
        amber: 'var(--color-amber)',
        leaf: 'var(--color-leaf)',
        danger: 'var(--color-danger)',
        surface: {
          bg: 'var(--surface-bg)',
          card: 'var(--surface-card)',
          border: 'var(--surface-border)',
          text: 'var(--surface-text)',
          muted: 'var(--surface-muted)',
        },
      },
      fontFamily: {
        display: ['FrauncesVariable', 'Fraunces', 'Georgia', 'serif'],
        body: ['DM SansVariable', 'DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card, 16px)',
        chip: 'var(--radius-chip, 9999px)',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        'soft-lg': 'var(--shadow-soft-lg)',
        ink: 'var(--shadow-ink)',
      },
      transitionDuration: {
        'micro-fast': 'var(--motion-micro-fast, 150ms)',
        micro: 'var(--motion-micro, 200ms)',
        'micro-slow': 'var(--motion-micro-slow, 250ms)',
        scene: 'var(--motion-scene, 600ms)',
        'scene-slow': 'var(--motion-scene-slow, 1000ms)',
      },
      transitionTimingFunction: {
        'power2-out': 'var(--ease-power2-out, cubic-bezier(0.25, 1, 0.5, 1))',
        'power3-in-out': 'var(--ease-power3-in-out, cubic-bezier(0.65, 0, 0.35, 1))',
        bounce: 'var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1))',
      },
    },
  },
  plugins: [],
};
