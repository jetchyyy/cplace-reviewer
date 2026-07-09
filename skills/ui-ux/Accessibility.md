# Accessibility Guideline

We strictly adhere to WCAG 2.1 Level AA guidelines to ensure all accountancy students, including those with visual or motor limitations, can study effectively.

## Key Access Features

1. **Semantic Structure:**
   - Every page has exactly one `<h1>` indicating the main subject matter.
   - Screen-readable metadata is provided for charts and diagrams using descriptive alt tags.
2. **Keyboard Navigation:**
   - Interactive components (options, buttons, links) are tabbable with a logical tab index sequence.
   - Interactive options use clear focus-visible outlines (`focus-visible:ring-2 focus-visible:ring-blue-500`).
   - Quiz navigation can be accomplished using keyboard hotkeys (keys `1`, `2`, `3`, `4` to pick options, `Enter` to submit, `Space` to flip flashcards).
3. **Screen Readers (ARIA):**
   - Option elements include `role="radio"` and option groups have `role="radiogroup"`.
   - Dynamic elements (like timers, score updates) utilize `aria-live="polite"` to notify screen readers of content shifts without interrupting study.
4. **Color Contrast:**
   - Important alerts (Success, Danger) do not rely solely on color. An icon (Check icon for success, Alert icon for danger) is always rendered alongside color codes to accommodate colorblind students.
