# Card Guidelines

Cards are the visual pillars of the CPA Review dashboard, used to group subjects, display metrics, render flashcards, and structure quiz questions.

## Structure & Geometry

1. **Border Radius:**
   - Standard Cards use `rounded-xl` (12px radius).
   - Container modules or larger sections use `rounded-2xl` (16px radius).
2. **Borders & Shadows:**
   - Cards have a light gray border (`border border-slate-100` / dark: `border-slate-800`).
   - Standard cards use a soft shadow (`shadow-sm`).
   - Interactive hover cards elevate to a medium shadow (`hover:shadow-md`).
3. **Internal Padding:**
   - Default spacing: `p-6` (24px) for desktop/tablets, and `p-4` (16px) for mobile layout containers.

## Design Mappings

- **SubjectCard:** Renders subject details. Uses a colored top bar representing the subject color theme (e.g., FAR Blue, TAX Amber).
- **Interactive Flashcard:** Employs a double-sided grid layout. On click, it triggers a 3D flip rotation using the custom CSS class `perspective-1000` and `rotate-y-180`.
- **StatCard:** Centered large text displaying numeric analytics. Background changes to light shades of blue/teal for accentuating top scores.
- **MistakeCard:** Incorporates a red boundary stripe (`border-l-4 border-l-red-500`) to visually flag high-priority items.
