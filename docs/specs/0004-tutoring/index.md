# 0004. Tutoring between students

**Date**: 2026-12-25
**Status**: Dropped on 2026-12-26. The code and its tables are gone. This page stays as a record.
**Decision record**: [rationale.md](./rationale.md)

## Summary

A student posts what they want to learn on a wall, and students of the same or an older series bid to teach it at their own price. It works like Upwork: each bid uses one from the tutor's balance. Getting verified gives free bids, and a tutor can buy more or subscribe. What the student pays for the lesson belongs to the tutor in full. The feature stays hidden from the live app until it is finished.

## Requirements

**User stories**:

- As a student, I want to say what I need and see a few offers so that I can choose a tutor I trust at a price I can pay.
- As a tutor, I want to set my own price and keep all of it.
- As a representative, I want to compare a grade sheet with the grades typed in so that the Verified mark means something.
- As the owner, I want tutors who use the wall a lot to pay for the running of the app.

**Acceptance criteria**:

The wall

- **AC-1**: A student can post a request with a course, topics from its syllabus, what they need, any requirements, an optional budget, online or in person, and a last date up to 30 days away. They can edit it until the first bid, close it at any time, and have at most 5 open.
- **AC-2**: A request is visible only to the student who wrote it, students of the same series and older ones, and the administrator. The server enforces this.
- **AC-3**: A tutor can make one bid on a request, with a price of 50 to 5,000 taka for the whole lesson, its length and a message. They can change or withdraw it until someone is chosen. Tutors see how many bids there are, but only their own price.
- **AC-4**: A student can also ask one tutor directly, starting from the rate on their tutor page. Only that tutor sees the request, and answering it uses no bid.
- **AC-5**: Choosing a bid closes the request and makes a lesson. Two choices at the same moment give one lesson.

Bids

- **AC-6**: Making a bid uses 1 from the tutor's balance. With none left, the bid is refused and nothing else changes. Changing a bid, or withdrawing it and bidding again on the same request, uses no more.
- **AC-7**: The bid comes back if the student closes the request, or its last date passes, without choosing anyone. A tutor who withdrew does not get it back.
- **AC-8**: Becoming verified gives 20 bids, once ever.
- **AC-9**: A tutor can buy bids in packs, or subscribe for 30 days at a time and get 40 bids at the start of each. Bids never run out by date. A subscription is never renewed without the tutor paying again.
- **AC-10**: A payment gives its bids once, and only after our server has asked the payment company and got a yes.
- **AC-11**: Paying never puts a tutor above another one. Verified tutors come first, then lower price.

Tutors

- **AC-12**: A student can turn on a tutor page with a short text and a rate per hour for each course they teach. It shows their name, series, rating, number of lessons, and whether they are verified.
- **AC-13**: A tutor uploads the grade sheet of a semester whose results they have added. A representative of their series or the administrator sees the sheet beside the typed grades, then approves it or returns it with a reason. Nobody can check their own.
- **AC-14**: A tutor is verified when the sheets of all their finished semesters are approved. The newest finished semester may be missing. Without sheets they are never verified. They can still bid with bids they bought, marked "Not verified".
- **AC-15**: The student sees a verified tutor's grade in the course they asked about. They see the CGPA only if the tutor chose to show it. Grades that nobody has approved are never shown.
- **AC-16**: A grade sheet is visible only to its owner and the people who may check it, and is deleted as soon as it is approved. Changing a grade in an approved semester removes the approval.

Everything else

- **AC-17**: The student pays the tutor directly, outside the app. The lesson shows the agreed price, and the app takes nothing from it.
- **AC-18**: After a lesson the student can give one rating of 1 to 5 with a short comment.
- **AC-19**: Anyone who can see a request or a tutor page can report it. The administrator can remove a request and stop a student from using tutoring.
- **AC-20**: While `TUTORING` is not `on`, no page, tab, action or notification of this feature exists for anyone.
- **AC-21**: Tutoring earns no XP, so money can never buy a level or a league place.
- **AC-22**: Every page works by keyboard, at 320px wide, in dark mode and with reduced motion, and has a page guide and a loading hint.

## Decision

**Chosen option**: Option 1, tutors pay for bids and the lesson money stays between the two students.

Payment code sits behind one small interface with two versions: a test one that moves no money, and bKash. Everything can then be built and tested before there is a payment account.

**Implementation skills**: `drizzle-orm-patterns` (`giuseppe-trisciuoglio/developer-kit`, `.agents/skills/drizzle-orm-patterns/`) · `zod` (`pproenca/dot-skills`, `.agents/skills/zod/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `web-rules` (`pproenca/dot-skills`, `.agents/skills/web-rules/`)

## Prices

All of these live in one file, `lib/tutoring/words.ts`, so changing one is a one line edit. They are a first guess, to be settled before launch.

| What             | Price                | Bids            |
| ---------------- | -------------------- | --------------- |
| Getting verified | Free, once           | 20              |
| Small pack       | 50 taka              | 10              |
| Large pack       | 100 taka             | 25              |
| Subscription     | 150 taka for 30 days | 40 at the start |

## Feature design

**Data model sketch**. People are roll numbers, as in spec 0003. Prices are whole taka.

| Table            | Main fields                                                                                                                                           | Rules                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `tutor_requests` | `id`, `roll`, `course_code` (to `curriculum`), `topics`, `body`, `requirements` (optional), `budget` (optional), `place`, `until`, `state`, `version` | One course each. `for_tutor` joins in step 3 |
| `tutor_bids`     | `request_id`, `roll`, `price`, `minutes`, `message`                                                                                                   | Key: request and roll. Never on one's own    |
| `bid_entries`    | `roll`, `reason` (verified, bought, plan, bid, returned), `ref`, `amount`, `created_at`                                                               | Key: roll, reason and ref. Never changed     |
| `tutor_lessons`  | `request_id`, `student`, `tutor`, `price`, `minutes`, `created_at`                                                                                    | Key: request                                 |
| `tutor_profiles` | `roll`, `about`, `show_cgpa` (default no), `blocked`                                                                                                  | Key: roll                                    |
| `tutor_rates`    | `roll`, `course_code`, `per_hour`                                                                                                                     | Key: roll and course                         |
| `grade_sheets`   | `roll`, `level`, `file` (empty once approved), `file_type`, `state`, `reason` (optional), `decided_by`, `decided_at`                                  | Key: roll and level                          |
| `tutor_orders`   | `id`, `roll`, `item`, `amount`, `provider`, `provider_id`, `state`, `paid_at`                                                                         | `provider_id` is unique                      |
| `tutor_reviews`  | `request_id`, `rating`, `comment` (optional)                                                                                                          | One for each lesson                          |
| `tutor_reports`  | `id`, `reporter`, `request_id` or `tutor`, `note`, `resolved_at` (optional)                                                                           |                                              |

The balance is the sum of `bid_entries`. The key makes every entry happen once: `ref` is the request for a bid and its return, the order for something bought, and `once` for getting verified.

**State transitions**:

- Request: open → chosen or closed. An open request whose last date has passed counts as expired, without being changed.
- Grade sheet: waiting → approved or returned. Returned → waiting again with a new file.
- Order: started → paid or failed.

Bids from expired requests are returned when the tutor next opens tutoring, so no scheduled job is needed.

**API surface**: server actions in `lib/tutoring`, all behind `getScheduleAccess()` and the `TUTORING` switch.

| Action                        | Input                                     | Who                                                                  | Main errors                         |
| ----------------------------- | ----------------------------------------- | -------------------------------------------------------------------- | ----------------------------------- |
| `courseTopics`                | course                                    | Any student                                                          | Unknown course                      |
| `saveRequest`, `closeRequest` | request, version                          | Its writer                                                           | Already has bids, date too far      |
| `saveBid`, `withdrawBid`      | request, version, price, minutes, message | Same or older series, not the writer                                 | No bids left, closed, changed       |
| `chooseBid`                   | request, tutor, price, minutes            | The request's writer                                                 | Bid changed, already chosen         |
| `saveTutorProfile`            | text, rates, CGPA choice                  | The tutor                                                            | Course not in the curriculum        |
| `sendGradeSheet`              | level, file                               | The tutor                                                            | No results yet, wrong type, too big |
| `decideGradeSheet`            | roll, level, yes or reason                | Representative of that series, or the administrator. Never the owner | Already decided                     |
| `startOrder`, `finishOrder`   | item, provider id                         | The tutor                                                            | Not paid, already paid              |
| `review`                      | request, rating, comment                  | The student                                                          | No lesson                           |

**Value sourcing**:

| Value                     | Source                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------- |
| Who may see a request     | The series in `roll` compared with `access.ownSeries`. An equal or smaller number may see it          |
| Topics to choose          | `topicsOf(course)` from the question bank. Their text is copied, so a changed syllabus breaks nothing |
| Bids left                 | Sum of `bid_entries.amount`                                                                           |
| Grade in the course, CGPA | `semester_results` through `lib/results/grades.ts`, only from approved semesters                      |
| Finished semesters        | `loadDegree(access)` for the tutor's series                                                           |
| Verified                  | `grade_sheets` with state approved, compared with the finished semesters                              |
| Subscribed until          | The newest paid subscription order, plus 30 days                                                      |
| Whether an order is paid  | The payment company's answer to our server. The address the browser returns to is never trusted       |
| Rating                    | Average of `tutor_reviews`, shown from 3 ratings on                                                   |

**Where it shows**:

| Place      | What                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| People     | A new tab, Tutoring, with the views Wall and Yours, then Tutors in step 3                                   |
| Tutor page | Opens in the side panel People already uses                                                                 |
| Profile    | Your tutor page and grade sheets. Representatives get a Grade sheets tab, and the administrator also Orders |
| Chat       | Opens between the student and the chosen tutor                                                              |
| Bell       | New bid, chosen, bid returned, grade sheet decided                                                          |

**Key invariants**:

- A balance is never below zero.
- One order gives its bids once, and getting verified gives bids once.
- A grade nobody approved is never shown to another student.

**Security model**: grade sheets, balances and other tutors' prices are private and checked on the server for every request. A grade sheet is read through a route that checks the viewer, is never cached, and has no public address. Files are accepted by their real content (JPEG, PNG or PDF), not their name. No card, PIN or bKash password ever touches this app, because tutors pay on bKash's own page.

**Configuration required** (documented in `.env.example` when each is added):

- `TUTORING`: `on` shows the feature. Anything else hides it. Stays off on the live site until launch.
- `BKASH_BASE_URL`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`: from bKash, for step 5.

**Critical test scenarios**:

- Post, bid, choose, and see the lesson from both sides, verifies **AC-1**, **AC-3**, **AC-5**, **AC-17**
- A younger series cannot see, open by address, or bid on a request, verifies **AC-2**
- Two browsers choose different bids at once, verifies **AC-5**
- Two bids at once with one bid left: one is made, and the balance is zero, verifies **AC-6**
- Withdraw and bid again, close with bids, and let a request expire, verifies **AC-6**, **AC-7**
- The browser comes back twice, never comes back, or claims a payment that failed, verifies **AC-10**
- A representative tries to approve their own sheet or one of another series, verifies **AC-13**
- With the switch off, every page and action is missing, verifies **AC-20**

## Build plan

Each step works from start to finish on its own. All of it stays hidden by the switch.

1. **Done.** Add the switch, the request, bid, balance and lesson tables, then the Wall: post, bid, choose, and open Chat with the tutor. Satisfies **AC-1**, **AC-2**, **AC-3**, **AC-5**, **AC-6**, **AC-7**, **AC-17**, **AC-20**, **AC-21**
2. Add grade sheets: upload, the page to check them, the Verified mark with its free bids, and the grade shown on a bid. Satisfies **AC-8**, **AC-11**, **AC-13**, **AC-14**, **AC-15**, **AC-16**
3. Add tutor pages with rates, the Tutors view, and asking one tutor directly. Satisfies **AC-4**, **AC-12**
4. Add packs and the subscription with the test payment. Satisfies **AC-9**, **AC-10**
5. Connect bKash, first in its test environment. Satisfies **AC-10**
6. Add ratings, reports, notifications, guides and hints, then check every page. Satisfies **AC-18**, **AC-19**, **AC-22**
7. Launch, only when the list below is done.

**Before launch**:

- [ ] A payment account in the owner's name, with the papers bKash asks for
- [ ] A check on whether RUET allows paid tutoring through a department portal
- [ ] Short rules people accept: no doing someone's assignments or exams, what happens to bought bids, who to contact
- [ ] Final prices
- [ ] One real purchase with a small amount

## Consequences

**Positive**:

- Tutors keep everything students pay them.
- The app sells only its own things, so it never holds or passes on other people's money.
- A cost for each bid keeps careless bids off the wall.

**Negative / tradeoffs**:

- In one department there may be few tutors, and paying to bid can put them off. The free bids matter most at the start.
- The app cannot help much if a lesson goes wrong, because the money never passed through it. Ratings and reports are the only protection.
- A representative sees the grades of classmates who want to be verified. The upload form says this before they send anything.

**Neutral**:

- People grows from three tabs to four.

## Follow-up

- [ ] Group lessons, where several students share the price.

## Rationale

See [rationale.md](./rationale.md).
