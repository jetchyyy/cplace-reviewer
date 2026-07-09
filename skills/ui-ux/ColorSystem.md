# Color System Guideline

This document details the color palette design decisions for the CPALE Review Platform. The palette was selected to convey professionalism, academic focus, and visual comfort during long study sessions.

## Palette Overview

| Role | Color Hex (Light) | Color Hex (Dark) | Purpose |
| :--- | :--- | :--- | :--- |
| **Primary** | `#2563EB` | `#3B82F6` | Primary actions, branding, focus states, accents |
| **Secondary** | `#0F172A` | `#F8FAFC` | Main headings, structure, deep UI accents |
| **Accent** | `#14B8A6` | `#2DD4BF` | Achievement indicators, progress markers, streak highlights |
| **Success** | `#22C55E` | `#4ADE80` | Correct answers, passed exams, completed goals |
| **Warning** | `#F59E0B` | `#FBBF24` | Bookmarked questions, flagged statuses, warning prompts |
| **Danger** | `#EF4444` | `#F87171` | Incorrect answers, failed exams, dangerous reset actions |
| **Background** | `#F8FAFC` | `#0B0F19` | Main layout backgrounds |
| **Card** | `#FFFFFF` | `#111827` | Surfaces, borders, modules |

## Design Rationale

1. **Academic Credibility (Primary Slate & Blue):** Dark Slate (`#0F172A`) paired with Royal Blue (`#2563EB`) builds an authoritative, institutional feel reminiscent of academic review boards.
2. **Visual Comfort:** Backgrounds are kept slightly off-white (`#F8FAFC`) to minimize eye strain. Dark mode maps to deep navy-gray (`#0B0F19`) rather than pure black (`#000000`) to avoid harsh glowing text contrast.
3. **Semantic Feedback:** Success green and danger red are critical in a quiz system. They use Tailwind's default 500/600 values for high visibility without being overwhelming.

## WCAG 2.1 Compliance

All text elements overlaying background colors must maintain a contrast ratio of at least:
- **4.5:1** for body text.
- **3.0:1** for large headings.
- Primary buttons use white text (`#FFFFFF`) on Blue (`#2563EB`), achieving a contrast of `5.01:1` (Passes AA).
