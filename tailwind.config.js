/** @type {import('tailwindcss').Config} */
const withOpacity = (variableName, rgbFallback, hexFallback) => {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgb(var(${variableName}-rgb, ${rgbFallback}) / ${opacityValue})`;
    }
    return `var(${variableName}, ${hexFallback})`;
  };
};

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: withOpacity('--color-ink', '11 31 29', '#0b1f1d'),
        teal: {
          DEFAULT: withOpacity('--color-teal', '15 118 110', '#0f766e'),
          soft: withOpacity('--color-teal-soft', '204 251 241', '#ccfbf1'),
        },
        sand: withOpacity('--color-sand', '250 247 242', '#faf7f2'),
        amber: withOpacity('--color-amber', '245 158 11', '#f59e0b'),
        leaf: withOpacity('--color-leaf', '22 163 74', '#16a34a'),
        danger: withOpacity('--color-danger', '220 38 38', '#dc2626'),
        brand: {
          DEFAULT: 'var(--color-brand, #0f766e)',
          text: 'var(--color-brand-text, #0f766e)',
          soft: 'var(--color-brand-soft, #ccfbf1)',
        },
        surface: {
          page: withOpacity('--surface-page', '250 247 242', '#faf7f2'),
          bg: withOpacity('--surface-bg', '255 255 255', '#ffffff'),
          card: withOpacity('--surface-card', '255 255 255', '#ffffff'),
          mutedBg: withOpacity('--surface-muted-bg', '243 239 230', '#f3efe6'),
          border: withOpacity('--surface-border', '229 231 235', '#e5e7eb'),
          text: withOpacity('--surface-text', '31 41 55', '#1f2937'),
          heading: withOpacity('--surface-heading', '11 31 29', '#0b1f1d'),
          muted: withOpacity('--surface-muted', '107 114 128', '#6b7280'),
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
