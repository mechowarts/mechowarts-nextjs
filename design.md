---
name: mechowarts-dashboard
source: extracted-from-code
character: "A calm academic workspace uses teal accents, clear type, and card surfaces to keep schedule information easy to scan. The interface stays practical and focused, without decorative imagery."
tokens: "styles/theme.css"
contrast: "Foreground on canvas measures 16.02:1 in light mode and 18.96:1 in dark mode. Foreground on primary measures 4.74:1 in light mode. Primary foreground on primary measures 17.16:1 in dark mode. White text on primary in light mode measures 3.74:1 and must not be used for normal text."
---

## Build mandate

Every Schedule page should feel like a complete part of the student portal, not a bare data table. Keep the important schedule details clear, include useful empty, loading, error, and saved states, and use the existing dashboard shell. Do not add decorative images.

## Character & direction

The interface is calm, academic, and practical. Teal is the accent. Light and dark surfaces come from the existing theme. Schedule information is dense, so hierarchy and readable labels matter more than decoration.

## Composition patterns

Use the dashboard sidebar for primary navigation and the account menu. Keep the header compact, with the current page title and notifications. Schedule pages use shared tabs, a clear page title, and grouped schedule content. The Class Routine uses a weekly grid. Exam Schedule groups confirmed assessments, tentative tests, past exams, and private marks by course.

## Component & usage rules (do's and don'ts)

- Reuse the dashboard shell and shadcn components before adding new primitives.
- Keep the Clerk profile photo and account controls in the sidebar, not the header.
- Keep active navigation, buttons, and status text readable in light and dark themes. Use `foreground` text on `primary` in light mode, and `primary-foreground` on `primary` in dark mode. Do not use the low contrast light theme pair of white text on `primary`.
- Use semantic theme tokens for color, spacing, borders, and radius. Do not add raw color values in page components.
- Use text and simple icons for schedule status. Do not use decorative photos or illustration blocks.

## Responsive & accessibility direction

Keep the weekly grid consistent across screen sizes, with horizontal scrolling on phones and day and period headings visible during scroll. Open the schedule editor as a side panel on larger screens and full screen on phones. Keep all controls keyboard operable, visibly focused, clearly labeled, and usable at narrow widths. Use a high contrast text token for meaningful labels in both themes.
