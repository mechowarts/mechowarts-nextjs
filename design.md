---
name: mechowarts-dashboard
source: extracted-from-code
character: "A calm academic workspace uses teal accents, clear type, and card surfaces to keep schedule information easy to scan. The interface stays practical and focused, without decorative imagery."
tokens: "styles/theme.css"
contrast: "Foreground on canvas measures 16.02:1 in light mode and 18.96:1 in dark mode. Primary foreground on primary measures 5.47:1 in light mode and 17.16:1 in dark mode."
---

## Build mandate

Every Schedule page should feel like a complete part of the student portal, not a bare data table. Keep the important schedule details clear, include useful empty, loading, error, and saved states, and use the existing dashboard shell. Do not add decorative images.

## Character & direction

The interface is calm, academic, and practical. Teal is the accent. Light and dark surfaces come from the existing theme. Schedule information is dense, so hierarchy and readable labels matter more than decoration.

## Landing page exception

The public landing page (`/`) tells Arif's story in full-screen scenes, so it may use illustration, 3D and scroll-driven motion. The dashboard rules above still apply everywhere else.

- Keep native scrolling. Pin a scene with sticky positioning, and let every puzzle solve itself when the visitor scrolls on.
- Skip the site header. Show Sign in in the hero, as a floating button once the hero scrolls away, and at the end.
- Take course codes and titles from `data/curriculum.json`, and set each scene in the year that teaches its topic.
- Make every interaction work by pointer, touch and keyboard.
- With reduced motion or a short viewport, show the same scenes unpinned. On phones, load 3D only when requested.
- Keep scene colors in the landing page's CSS modules and SVGs, not in the shared theme.

## Composition patterns

Use the dashboard sidebar for primary navigation and the account menu. Keep the header sticky and display the page title once alongside page actions and notifications. Keep the header in a single row on every screen. Use icon buttons with tooltips and accessible names. Allow the controls to scroll horizontally on narrow screens. Keep the desktop sidebar at viewport height and use a slide-out menu on phones. Class Routine fills the working area with a weekly calendar. Use icon buttons with tooltips in the header and open individual events in dialogs. Exam Schedule groups confirmed assessments, tentative tests, past exams, and private marks by course.

## Component & usage rules (do's and don'ts)

- Reuse the dashboard shell and shadcn components before adding new primitives.
- Keep the Clerk profile photo and account controls in the sidebar, not the header.
- Keep active navigation, buttons, and status text readable in light and dark themes. Pair `primary-foreground` with `primary` and `primary-hover` in both themes. Keep filled buttons opaque on hover.
- Use semantic theme tokens for color, spacing, borders, and radius. Do not add raw color values in page components.
- Use text and simple icons for schedule status. Do not use decorative photos or illustration blocks.

## Responsive & accessibility direction

Keep the weekly grid consistent across screen sizes, with horizontal scrolling on phones and day and period headings visible during scroll. Open the schedule editor as a side panel on larger screens and full screen on phones. Keep all controls keyboard operable, visibly focused, clearly labeled, and usable at narrow widths. Use a high contrast text token for meaningful labels in both themes.

Use an 8px radius for form controls and buttons, and 12px for cards and dialogs. Calendar cells align edge to edge with square corners and a thin horizontal rule at each period boundary, including inside multi-period labs.

## Portal layout and interaction

- Use Inter for interface text. Use 14px for body copy and actions, 12px for dates and metadata, and 16–24px semibold headings. Use sentence case for actions.
- Reserve teal fills for primary actions and selected navigation. Pair every status color with a label or icon. Use visible keyboard focus and labels on icon controls.
- Use the supplied split sign-in design. Center the roll form on the card surface with seven cells grouped 2–2–3 and a separate Google action. Keep the form within 384px. Use the shared teal buttons, 8px control corners, 14px copy and a 20–24px heading. The illustration occupies the right half on large screens and disappears on smaller screens.
- Use one primary scroll area per screen. Let the calendar own its scroll area, keep day and period headings sticky, and use thin scrollbars. Only constrain sidebar and dialog scrolling when content exceeds the viewport.
- On Courses, use a responsive card grid and one dashboard per course. Keep bulk controls near the selection. Administration uses one tab row with permissions enforced on the server.
