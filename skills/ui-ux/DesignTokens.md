# Design Tokens

This document details the standard styling classes mapped directly to Tailwind utility tokens.

## Typography Tokens

```css
--font-sans: 'Inter', system-ui, -apple-system, sans-serif;
--font-display: 'Outfit', 'Inter', system-ui, sans-serif;

/* Utility classes mapping */
.text-header-lg { @apply font-display font-semibold text-2xl tracking-tight text-slate-900 dark:text-slate-100; }
.text-header-md { @apply font-display font-medium text-lg text-slate-800 dark:text-slate-200; }
.text-body-regular { @apply font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-400; }
.text-body-bold { @apply font-sans font-semibold text-sm text-slate-900 dark:text-slate-100; }
```

## Border Radius Tokens

```css
--radius-sm: 6px;   /* rounded-md */
--radius-md: 8px;   /* rounded-lg */
--radius-lg: 12px;  /* rounded-xl */
--radius-xl: 16px;  /* rounded-2xl */
```

## Shadow & Elevation Tokens

```css
--shadow-elevation-1: 0 1px 2px 0 rgba(15, 23, 42, 0.05); /* shadow-sm */
--shadow-elevation-2: 0 4px 6px -1px rgba(15, 23, 42, 0.1), 0 2px 4px -2px rgba(15, 23, 42, 0.1); /* shadow */
--shadow-elevation-3: 0 10px 15px -3px rgba(15, 23, 42, 0.1), 0 4px 6px -4px rgba(15, 23, 42, 0.1); /* shadow-md */
```
