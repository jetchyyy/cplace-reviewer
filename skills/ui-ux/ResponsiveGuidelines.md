# Responsive Design Guidelines

The interface follows a mobile-first philosophy, adapting smoothly from standard mobile devices to ultrawide desktop monitors.

## Breakpoint Map

We align with standard screen sizes for the CPALE platform:

| Breakpoint | Minimum Width | Layout Adaptations |
| :--- | :--- | :--- |
| **Mobile XS** | `320px` | Single-column stack, compressed margins, small buttons (`px-3 py-1.5`) |
| **Mobile SM** | `375px` / `425px` | Standard mobile layout, primary text, grid list for flashcard items |
| **Tablet MD** | `768px` | Sidebar transitions into sticky side-dock, charts collapse into 1-2 columns, double columns for subtopics |
| **Desktop LG** | `1024px` | Persistent navigation column, 3-column layouts for study cards, full-size charts |
| **Wide Desktop XL** | `1280px` / `1440px` | Maximum container width (`max-w-7xl`), centered alignment, large typography |

## Fluid Layout Strategies

1. **Grids:** Use responsive tailwind grid configurations: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.
2. **Tables:** Financial computational tables must use container wraps with `overflow-x-auto` to allow sideways scrolling on narrow mobile views without breaking the outer container.
3. **Hidden Layout Sections:** Minor sidebars or supplementary progress logs are hidden on mobile (`hidden md:block`) to prioritize screen space for the core study content.
