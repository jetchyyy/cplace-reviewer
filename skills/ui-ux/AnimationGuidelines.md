# Animation Guidelines

Animations are powered by **Framer Motion** and CSS Transitions to create a high-quality educational experience.

## Motion Guidelines

1. **Page Transitions:**
   - **Type:** Fade & Slide.
   - **Settings:** `initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}`.
   - **Timing:** Duration `0.3s`, easing curve `easeInOut`.
2. **Flashcard Flip:**
   - **Type:** 3D Rotate Y.
   - **Settings:** Card flips 180 degrees (`transform: rotateY(180deg)`). Backface visibility is hidden (`backface-visibility: hidden`) to prevent text overlap.
   - **Timing:** Duration `0.4s`, easing curve `cubic-bezier(0.4, 0, 0.2, 1)`.
3. **Hover Micro-Interactions:**
   - **Type:** Responsive scaling.
   - **Settings:** Cards scale up slightly on hover (`scale-101` or `hover:scale-[1.01]`). Buttons depress slightly on click (`active:scale-[0.98]`).
   - **Timing:** Transition duration `150ms`.

## Performance Focus

- To ensure smooth 60fps renders on mobile devices, layouts do not animate properties that trigger layout thrashing (like `width`, `height`, or `margin`). Instead, we animate hardware-accelerated properties: `transform` (scaling/translation) and `opacity`.
