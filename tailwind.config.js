/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--color-ink, #0B1F1D)',
        teal: {
          DEFAULT: 'var(--color-teal, #0F766E)',
          soft: 'var(--color-teal-soft, #CCFBF1)',
        },
        sand: 'var(--color-sand, #FAF7F2)',
        amber: 'var(--color-amber, #F59E0B)',
        leaf: 'var(--color-leaf, #16A34A)',
        surface: {
          text: 'var(--color-text, #1F2937)',
          muted: 'var(--color-muted, #6B7280)',
        },
        danger: 'var(--color-danger, #DC2626)',
      },
      fontFamily: {
        display: ['FrauncesVariable', 'Fraunces', 'Georgia', 'serif'],
        body: ['DM SansVariable', 'DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        chip: '9999px',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(11, 31, 29, 0.06), 0 2px 6px -1px rgba(11, 31, 29, 0.04)',
        'soft-lg':
          '0 10px 30px -4px rgba(11, 31, 29, 0.08), 0 4px 12px -2px rgba(11, 31, 29, 0.04)',
      },
    },
  },
  plugins: [],
};
