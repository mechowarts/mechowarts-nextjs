---
name: mechowarts-assembly
source: chosen direction, spec 0002
character: "Your semester is a machine you put together. Engineering drawing conventions show progress: dashed is still to do, brass is earned, teal is what to tap. Everything else stays plain."
reference: "docs/specs/0002-design-system/reference.png"
tokens: "styles/theme.css"
---

## The idea

Each semester is one machine and each course is a part of it. Finishing topics fits the parts. The style comes from assembly drawings, which every student here learns to read in first year.

It must feel grown up and be quick to use. When the idea and clarity disagree, clarity wins.

## Five rules

1. **One message per screen.** The title says what matters most now. One sentence explains it. One filled button acts on it.
2. **Plain facts first.** Say "3 of 6 topics are ready" before showing any drawing.
3. **One number per message.** Never show the same progress as a score, a rate and a bar together. A bar and its sentence are enough.
4. **Colour has a job.** Teal means tap here. Brass means earned. Red means a problem. Nothing else uses them.
5. **Progress never gets in the way.** It cannot block, delay or hide a class time, a mark or a file.

Do not add mascots, coins, points, confetti, scoreboards or "boss" wording. The group derby lives in Practice, never on Today.

## Colour

| Token         | Light     | Dark      | Use                                  |
| ------------- | --------- | --------- | ------------------------------------ |
| `page`        | `#eef3f3` | `#0f1d20` | Page background                      |
| `sheet`       | `#ffffff` | `#15272b` | Menus, dialogs, the machine sheet    |
| `ink`         | `#11292d` | `#e8f1f0` | Text and drawing lines               |
| `muted`       | `#52686c` | `#9db3b5` | Secondary text                       |
| `line`        | `#d3dddd` | `#294045` | Dividers                             |
| `dash`        | `#6d868b` | `#7f999d` | Dashed outline for unfinished things |
| `action`      | `#0b6e66` | `#6bd3c5` | Buttons, links, selected items       |
| `on-action`   | `#ffffff` | `#06201e` | Text on an action fill               |
| `selected`    | `#dff0ee` | `#1f383b` | Background of the selected menu item |
| `earned`      | `#b27a1e` | `#d9a950` | Finished topics, days and parts      |
| `earned-soft` | `#f0d9a8` | `#d9a950` | Finished parts in the drawing        |
| `steel`       | `#dbe5e8` | `#2b4146` | Neutral parts in the drawing         |
| `danger`      | `#ae1134` | `#ff98a8` | Errors and destructive actions       |

- In code, `muted` is named `muted-foreground`, because shadcn uses `muted` for a surface.
- Text needs a contrast of at least 4.5 to 1. Icons, outlines and fills need 3 to 1.
- `earned` is a fill, never a text colour. It does not reach 4.5 to 1 in light mode.
- Never rely on colour alone. Pair it with a tick, a label, or the solid and dashed difference.

## Type

One family: **Anek Latin**, with **Anek Bangla** for Bangla text so both match in chat and names.

| Role      | Size                    | Weight |
| --------- | ----------------------- | ------ |
| Title     | 32px, 26px on phones    | 640    |
| Section   | 18px                    | 620    |
| Body      | 16px                    | 400    |
| Secondary | 14px, the smallest size | 400    |

- The phone tab labels may use 12px. The focus timer may use a larger number. There are no other exceptions.
- Use sentence case everywhere. Do not use uppercase labels.
- Use figures of equal width for times, marks and counts.

## Space and shape

- Space comes from 4, 8, 12, 16, 24 and 32px.
- Page padding is 18px on phones and 30px on desktop. Page content is at most 1120px wide, except the calendar.
- Buttons and inputs have 8px corners. The machine sheet has 4px corners and a 1.5px ink border, like a drawing sheet. Dialogs have 12px corners.
- Prefer lists with thin dividers over boxes. Only the machine sheet and dialogs get a border. Never put a box inside a box.
- Only floating things (menus and dialogs) have a shadow.

## Menu

Five places, with the same names everywhere. A sidebar on desktop and a tab bar at the bottom on phones.

| Place    | What it holds                                                |
| -------- | ------------------------------------------------------------ |
| Today    | The next thing to do, classes today, the machine, focus days |
| Courses  | Theories and Sessionals, with a page for each course         |
| Practice | Class test prep, the focus timer, stats and the group derby  |
| Calendar | The class routine and all exams                              |
| People   | Students, teachers and staff                                 |

- The top bar is the same on every page: the place on the left, then Chat, notifications and the account on the right. Tools for one page never go in it.
- The pages inside a place are tabs in the top bar. Phones show the place name first and the tabs in a second row that scrolls sideways. There is no third level of menu.
- Moving between tabs keeps the chosen series and semester.
- Profile, Administration, admin editing, dark mode and signing out sit in the account menu.
- The list of places and tabs lives in `components/dashboard/places.ts`.
- Hide tools that are not finished. Do not link to a "Coming soon" page.
- A place has one name in the menu, title, buttons and messages.

## Page layout

- Order: date or back link, title, one sentence, progress, main button, content.
- Use one scroll area per page. On phones, the main button may stick above the tab bar.
- On desktop, use at most two columns. On phones, use one.
- Put rare actions in one "More" menu instead of a row of icons.
- Full width pages such as the calendar have one `Toolbar` above the content. Other pages put their tools beside the title with `PageHeader`.

## Components

- **Button:** one filled button per screen. Others are outlined or plain text. At least 44px tall on phones and 40px on desktop. The label says what happens, such as "Practise convolution".
- **Progress track:** one segment per topic. Finished is solid `earned`. Unfinished is an empty dashed outline. Use a plain bar above 12 topics. Always write the count beside it.
- **Topic row:** a square mark, the name, and one line of detail. Finished shows brass with a tick. Unfinished is dashed. The next topic has a teal name.
- **Machine sheet:** the drawing on top and a numbered parts list below. Each row has the part, course, bar and count, and opens the course. A part is a dashed outline until its first topic is ready, then fills with brass from the bottom up. If a semester has no drawing, show only the parts list.
- **Focus days:** seven squares for the last seven days. There is no penalty or warning for a missed day.
- **Class row:** time, course name, then code and room.
- **Dialog and side panel:** one shared height limit, 88% of the screen, with the actions always visible. Full screen on phones.
- **Select, card, badge and table:** use the shared component in `components/ui/`. Do not style a raw element. For a simple list of options use `Choice`, which also shows its value while the page loads. A lint rule blocks raw selects, custom text sizes and capital letter labels.
- **Asking first:** use `ConfirmAction` before deleting something, never the browser's own pop up. The button that opens it is plain red text, not a red block.

## States

- **Empty:** say what will appear and offer the next step.
- **Not for you:** say who the page is for and offer a way back with `NoAccess`. Do not send people away without a word.
- **Loading:** keep the layout in place with skeletons.
- **Error:** say what failed and how to fix it, next to where it happened.
- **Saved:** change the thing itself. Do not add a message for small changes.

## Motion

When a topic is finished, its segment and its part fill once, in 300ms. That is the only celebration. Menus and dialogs may fade or slide for up to 200ms. With reduced motion, changes are instant.

## Accessibility

- Every control works by keyboard, shows a clear focus ring and has a name.
- The machine drawing is decorative for screen readers. The parts list carries the same facts as text.
- Touch targets are at least 44px on phones.
- Pages work at 320px wide without sideways scrolling, except the calendar and exam tables.

## Calendar and exam tables

- Keep the weekly grid the same at every size. Phones scroll it sideways with day and period headings fixed.
- Cells meet edge to edge with square corners and a thin line at each period, including inside long labs.
- The calendar owns its own scroll area.

## Sign in

Keep the split page: the roll form on one side with seven cells grouped 2, 2 and 3, a separate Google button, and an illustration on large screens only. The form is at most 384px wide.

Never ask if someone is new. The roll number tells us: a password box for an existing account, the Google button for a Google student, the new account form for a roll we have not seen, or a note when the series is not set up.

The illustration tells the landing page story, one year at a time, with the same people and colours. It moves on by itself, can be paused, and stays still when the device asks for less motion.

## Landing page exception

The public landing page (`/`) tells Arif's story in full screen scenes, so it may use illustration, 3D and scroll driven motion, and its own type and colours.

- Keep native scrolling. Pin a scene with sticky positioning, and let every puzzle solve itself when the visitor scrolls on.
- Skip the site header. Show Sign in in the hero, as a floating button once the hero scrolls away, and at the end.
- Take course codes and titles from `data/curriculum.json`, and set each scene in the year that teaches its topic.
- Make every interaction work by pointer, touch and keyboard.
- With reduced motion or a short viewport, show the same scenes unpinned. On phones, load 3D only when requested.
- Keep scene colours in the landing page's CSS modules and SVGs, not in the shared theme.
