/** @type {import('tailwindcss').Config} */

// Design tokens live as CSS variables on `:root` in src/styles/index.css
// (values from the Artlas Design artifact's DESIGN.md). Tailwind only points
// at them, so code that can't use classes (MapLibre styles, inline styles)
// reads the same values via `var(--…)` or `cssVar()` in src/lib/tokens.ts.
const v = (name) => `var(--${name})`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('ink'),
        'ink-2': v('ink-2'),
        'ink-3': v('ink-3'),
        bg: v('bg'),
        'bg-2': v('bg-2'),
        surface: v('surface'),
        'label-bg': v('label-bg'),
        line: v('line'),
        'line-2': v('line-2'),
        accent: v('accent'),
        'accent-deep': v('accent-deep'),
        'accent-soft': v('accent-soft'),
        'on-accent': v('on-accent'),
        'status-open': v('status-open'),
        'row-hover': v('row-hover'),
      },
      fontFamily: {
        display: [v('font-display')],
        body: [v('font-body')],
        mono: [v('font-mono')],
      },
      fontSize: {
        // Named type scale from DESIGN.md → `text-display-xl`, `text-meta`, …
        'display-hero': ['120px', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'display-xl': ['64px', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'display-l': ['48px', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'display-m': ['32px', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'tile-title': ['21px', { lineHeight: '1.15' }],
        'row-title': ['17px', { lineHeight: '1.3' }],
        meta: ['12px', { lineHeight: '1.4' }],
        kicker: ['11px', { lineHeight: '1.4', letterSpacing: '0.18em' }],
        caption: ['10px', { lineHeight: '1.4', letterSpacing: '0.08em' }],
      },
      borderRadius: {
        sm: v('r-sm'),
        md: v('r-md'),
        lg: v('r-lg'),
        pill: v('r-pill'),
      },
      boxShadow: {
        card: v('shadow-card'),
        lift: v('shadow-lift'),
        hang: v('shadow-hang'),
      },
      spacing: {
        // Fills the gap between Tailwind's 14 (56px) and 16 (64px); the
        // editorial layouts use a 60px rhythm.
        15: '60px',
      },
    },
  },
  plugins: [],
};
