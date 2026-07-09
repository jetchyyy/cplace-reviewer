# Interaction Guidelines

A highly interactive review engine is key to student engagement. This guide outlines standard interaction behaviors across states and actions.

## Standard Form Behaviors

1. **Option Selection:**
   - Hovering over a multiple-choice option highlights it in light slate (`bg-slate-50`).
   - Selected option outlines itself in primary blue (`border-blue-600 bg-blue-50/50`).
   - After verification, correct options instantly turn green (`border-green-500 bg-green-50/30`), while incorrect selections turn red (`border-red-500 bg-red-50/30`).
2. **Text Input Fields:**
   - Active focus is marked with a subtle blue ring (`focus:ring-2 focus:ring-blue-500`).
   - Placeholder text uses a light grey color (`placeholder-slate-400`).

## Interactive Feedback Loops

- **Streak Animation:** Daily streak icons on the home screen pulse with keyframe animations to reward daily consistency.
- **Scroll Behavior:** Smooth scrolling (`scroll-behavior: smooth`) is applied to layout sheets and long resources documents.
- **Sidebar Collapsing:** On mobile, clicking the menu toggles a slide-out drawer with a backdrop overlay. Clicking the backdrop closes the drawer.
