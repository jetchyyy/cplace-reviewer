# Button Guidelines

Buttons serve as primary vehicles for user progression (e.g., submitting quizzes, selecting answers, starting mock exams).

## Button Variants

1. **Primary Button:**
   - **Styling:** Royal blue background (`bg-blue-600`), white text, semi-bold.
   - **Purpose:** Principal calls to action (e.g., "Start Exam", "Submit Answers").
2. **Secondary Button:**
   - **Styling:** Slate outline or background (`bg-slate-100 dark:bg-slate-800`), slate text.
   - **Purpose:** Supporting actions (e.g., "Reset Timer", "Previous Question").
3. **Accent/Success Button:**
   - **Styling:** Teal background (`bg-teal-600`) or Green background (`bg-green-600`).
   - **Purpose:** Positive progress completion, adding bookmarks.
4. **Danger Button:**
   - **Styling:** Red background (`bg-red-600`).
   - **Purpose:** Destructive actions (e.g., "Reset Progress", "Clear Mistakes").

## Interactive States

All buttons must have defined Tailwind transitions:
- **Default State:** Regular solid color or outline.
- **Hover State:** Slightly darker bg shade (`hover:bg-blue-700`) and slight elevation scale (`hover:scale-[1.02]`).
- **Active (Click) State:** Deeper indentation scale (`active:scale-[0.98]`).
- **Focus State:** Clear blue border outline (`focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`).
- **Disabled State:** Opacity `50%`, cursor `not-allowed`.

## Dimensions & Touch Targets

- **Standard Button:** Height `h-11` (44px) - meets the minimum touchscreen target height of 44px.
- **Icon Buttons:** Minimum `w-11 h-11` bounding box for small circular controls.
- **Padding:** Vertical padding `py-2.5`, horizontal `px-5`.
