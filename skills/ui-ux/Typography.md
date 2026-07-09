# Typography Guideline

The typography system is structured to optimize reading speed and comprehension, which is critical for solving verbose accounting and legal problems.

## Font Families

- **Headers & Display:** `Outfit` or `Inter` (sans-serif)
- **Body & Numerical Data:** `Inter` (sans-serif) - chosen for its exceptional readability at small sizes and high-legibility tabular numbers.
- **Monospace Code/Problem Statements:** `Fira Code` or system monospace (used sparingly for raw transaction ledgers or T-accounts).

## Type Scale

We follow a modular scale based on a 1.250 ratio (Major Third):

| Class | Size (Rem) | Size (Px) | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `text-xs` | `0.75rem` | `12px` | `1rem` | Captions, small helper text, tags |
| `text-sm` | `0.875rem` | `14px` | `1.25rem` | Primary body text, options, tables |
| `text-base` | `1rem` | `16px` | `1.5rem` | Question stem, explanations, resources text |
| `text-lg` | `1.125rem` | `18px` | `1.75rem` | Subheadings, card titles |
| `text-xl` | `1.25rem` | `20px` | `1.875rem` | Dashboard section headings |
| `text-2xl` | `1.5rem` | `24px` | `2rem` | Page titles, major stats |
| `text-3xl` | `1.875rem` | `30px` | `2.25rem` | Score displays, Hero headlines |

## Accessibility & Readability

1. **Line Length:** Body text columns are limited to a max-width of `65ch` (characters per line) to prevent eye fatigue.
2. **Tabular Numerals:** For numerical data tables, financial statements, and computations, we utilize Tailwind `tabular-nums` to ensure columns align perfectly.
3. **Contrast:** Text colors transition from deep slate (`#0F172A`) for high priority to muted slate (`#475569`) for metadata.
