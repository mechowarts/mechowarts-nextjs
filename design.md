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

Do not add mascots, coins, confetti or "boss" wording. XP, levels, leagues and badges live in Practice and Profile, never on Today or a course page. XP may also show where it is earned: inside an open lesson, and while a student adds semester results. The course pages themselves stay free of it. Show one of them at a time, as a plain sentence and at most one bar.

## Colour

| Token         | Light     | Dark      | Use                                  |
| ------------- | --------- | --------- | ------------------------------------ |
| `page`        | `#ffffff` | `#0f1d20` | The one background of the whole app  |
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

- **Stay flat.** The page, sidebar, bars, tables, cards, menus and dialogs share one background. `sheet` and `card` in code are other names for it. Separate things with space or a thin line, never with a second shade.
- Only three things have a fill: what is selected or scheduled (`selected`), a test or exam (`warning-surface`), and the semester machine. A faint grey is allowed for hover and loading.
- The semester machine is the one coloured panel, drawn like a blueprint: `#12414c` in both light and dark, with pale lines and brass parts. Its colours live in the `.blueprint` class. Do not use them elsewhere.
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
- Page padding is 18px on phones and 30px on desktop. Page content is at most 1120px wide. Pages of people and accounts may use 1440px, and the calendar uses everything.
- Buttons and inputs have 8px corners. The machine panel has 4px corners. Cards and dialogs have 12px corners. Filters and the timer's choices are pills.
- Use a grid of cards for people, teachers and courses you manage. A card is a thin line with no fill and no shadow. Its line is dashed while something is missing, such as an approval or a teacher.
- Use a list with thin dividers for everything else. Never put a box inside a box.
- Only floating things (menus and dialogs) have a shadow.

## Menu

Five places, with the same names everywhere. A sidebar on desktop and a bar at the bottom on phones, which never holds more than five. The open place has a `selected` background in both.

| Place    | What it holds                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------- |
| Today    | The next thing to do, classes today, the machine, focus days                                      |
| Courses  | Theories, Sessionals, Notes, Report cover and All semesters, with a page for each course and note |
| Practice | The focus timer, the question bank, the weekly championship, leagues and stats                    |
| Calendar | The class routine and all exams                                                                   |
| People   | Students, teachers and staff                                                                      |

Profile is not in the list, because your own picture opens it. It holds your details and settings, and the admin pages for people who run a series. Content managers get only Questions there. On desktop your picture, name and email or roll number are at the foot of the sidebar. On phones your picture is at the right end of the top bar.

- The top bar is the same on every page: the pages of the open place on the left, then Chat and notifications. On the People pages, the search and filters are there too, and phones fold them into one search button. Other tools never go in it.
- When the sidebar is collapsed, the logo opens it again.
- On desktop those pages are tabs. On phones the bar shows the name of the open page, and tapping it opens a menu with the others. There is no third level of menu.
- Moving between tabs keeps the chosen series and semester.
- Dark mode, page guides, admin editing, the Google account and signing out are the settings on the Profile page.
- The list of places and tabs lives in `components/dashboard/places.ts`.
- Hide tools that are not finished. Do not link to a "Coming soon" page.
- A place has one name in the menu, title, buttons and messages.

## Page layout

- Order: date or back link, title, one sentence, progress, main button, content.
- Leave out a title that only repeats the open tab, as on the People pages. Keep it for screen readers.
- Use one scroll area per page. On phones, the main button may stick above the tab bar.
- On desktop, use at most two columns. On phones, use one.
- Put rare actions in one "More" menu instead of a row of icons.
- When something can be a grid or a list, the grid is what opens. The list is one button away.
- Full width pages such as the calendar have one `Toolbar` above the content. Other pages put their tools beside the title with `PageHeader`.

## Components

- **Button:** one filled button per screen. Others are outlined or plain text. At least 44px tall on phones and 40px on desktop. The label says what happens, such as "Practise convolution".
- **Progress track:** one segment per topic. Finished is solid `earned`. Unfinished is an empty dashed outline. Use a plain bar above 12 topics. Always write the count beside it.
- **Topic row:** a square mark, the name, and one line of detail. Finished shows brass with a tick. Unfinished is dashed. The next topic has a teal name.
- **Teacher:** wherever a teacher is named, show their picture in a small circle before the name. Use `TeacherNames`, or `teacherOptions` inside a `Choice`. It is the full name, and only a narrow grid shows the letters of the timetable, such as "FRB". Without a picture the circle shows a person or their initials.
- **Person card:** `PersonCard`, with the picture, name and one short line. Nothing else goes on the card. Tapping it opens a side panel with `PersonDetails` and the buttons.
- **Filters:** `FilterPills` for a few groups that each show a count.
- **Focus timer:** one dial with sixty marks that go out as time passes, the time in large figures, and one round button. Everything else on the page stays quiet.
- **Machine sheet:** the drawing on top and a numbered parts list below. Each row has the part, course, bar and count, and opens the course. A part is a dashed outline until its first topic or lab is done, then fills with brass from the bottom up. Theories are parts of the machine and fill with topics learned. Sessionals are what stands around it and fill with labs attended. Pointing at a part in the list or the drawing fades the others. The drawing stays in view while the list scrolls. If a semester has no drawing, show only the parts list.
- **Focus days:** seven squares for the last seven days. There is no penalty or warning for a missed day. On wide screens they sit beside the plan at the top of Today.
- **League table:** place, picture, name with one short line, and this week's XP. The student's own row has the `selected` background. A small heading marks who is moving up, staying or moving down. List only students who earned XP this week, so nobody is shown with a zero.
- **Class row:** time, course name, code and room, then the teachers.
- **Question list:** one row for each question, with its formulas drawn, its topic and the years it was asked. Answers are never in the list. A row opens a side panel, where seeing the answer is its own step.
- **Question to practise:** where it was asked in one quiet line, the question at reading size, then one button. The solution opens below it, never beside it. Drawings sit on white in both themes, and open on their own to zoom in.
- **Questions to read:** the whole paper or topic under each other, numbered, with one button that stays on top to open or close every solution. Each question keeps its own small buttons below it: solution, save, report.
- **Lesson:** a flat stage with a thin line around it: the formula on top, one drawing, and the words that are said below it. Point at a part by fading the others. Only what moves in the drawing is teal, such as a current. One step of the lesson is open at a time. Course pages list lessons by chapter, and only the chapter with the next lesson is open.
- **Running test:** the name, the time left and Finish stay on top while the questions scroll. No guide opens over it.
- **Running championship:** the same as a running test. A lost connection is one quiet line under the time, and the answers are sent again by themselves, also from any other page. Until 10 PM it never says how it went.
- **Dialog and side panel:** one shared height limit, 88% of the screen, with the actions always visible. Full screen on phones.
- **Select, card, badge and table:** use the shared component in `components/ui/`. Do not style a raw element. For a simple list of options use `Choice`, which also shows its value while the page loads. A lint rule blocks raw selects, custom text sizes and capital letter labels.
- **Asking first:** use `ConfirmAction` before deleting something, never the browser's own pop up. The button that opens it is plain red text, not a red block.

## States

- **Empty:** say what will appear and offer the next step.
- **Not for you:** say who the page is for and offer a way back with `NoAccess`. Do not send people away without a word.
- **Loading:** keep the layout in place with skeletons.
- **Error:** say what failed and how to fix it, next to where it happened.
- **Saved:** change the thing itself. Do not add a message for small changes.

## Notifications and toasts

- The bell holds the record. Everything a student was told is in its list, with All and Unread filters, Mark all as read and Clear all.
- A toast is for something that arrives from elsewhere while the student is doing something else. Never use one to confirm what the student just did on the page. Undo stands where the thing was, not in a toast over it.
- All toasts look the same. Use `NoticeToast`. More than two at once become one.
- Put the next step in the notification itself, such as Mark absent or Add marks, and show the result in the same place.
- Chat messages stay quiet while Chat is open.

## Page guides and hints

- The first visit to a page lights up a few things on it, one at a time, and says what they do. The rest of the page is dimmed. Four steps at most, and only for things the page can't explain itself.
- It shows once on each device, can always be skipped, and waits while the student is typing or has something open. The switch on the Profile page turns guides off, or replays them.
- Every new page or tab gets a guide in `components/guide/guides.ts`. Point at things with a `data-guide` name.
- While a page loads, one hint about that page shows under the skeletons. It must be true and useful, never a joke.

## Motion

When a topic is finished, its segment and its part fill once, in 300ms. That is the only celebration. In a lesson the drawing may change with the voice, and a current may run along a wire. Menus and dialogs may fade or slide for up to 200ms. The light of a page guide may take 350ms to move, and pulses twice. With reduced motion, changes are instant.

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
- Skip the site header. Show Sign in in the hero, as a floating button once the hero scrolls away, and at the end. The floating button steps aside while words pass below it.
- Take course codes and titles from `data/curriculum.json`, and set each scene in the year that teaches its topic.
- Make every interaction work by pointer, touch and keyboard.
- With reduced motion or a short viewport, show the same scenes unpinned. On phones, load 3D only when requested.
- Keep scene colours in the landing page's CSS modules and SVGs, not in the shared theme.
