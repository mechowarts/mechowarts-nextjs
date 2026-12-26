# Scope: Mechowarts

Student portal for the Department of Mechatronics Engineering at RUET.

**Build approach:** Tracer Bullet (build one thin path through data, access, and pages before expanding).
**Workflow:** Beta (verify the app and add tests after building).

_These are recommendations to keep your build orderly. You can skip anything that does not fit._

## At a glance

| #   | Feature                                         | Phase   | Status      |
| --- | ----------------------------------------------- | ------- | ----------- |
| 1   | Schedule                                        | Slice 1 | done        |
| 2   | XP, leagues, badges and the weekly championship | Slice 2 | in-progress |
| 3   | Tutoring between students                       | Slice 3 | in-progress |
| 4   | Notes                                           | Slice 3 | in-progress |
| 5   | Lessons                                         | Slice 4 | in-progress |

## Slice 1: Schedule

### 1. Schedule · done

Two Schedule pages let students view class and exam information, while representatives manage assigned series and one administrator manages series access.
**Done when:** Students can view their series routine and exam schedule, save private marks, and select archived semesters. Representatives and the administrator can manage only the schedules their roles allow.

- [x] Design it (spec): `/architect Schedule`
- [x] Build it: `/develop Schedule`
  - [x] Database and role checks, including administrator and representative access (AC-2, AC-7, AC-8)
  - [x] Class Routine, representative setup, publication, and archive flow (AC-2, AC-3, AC-6, AC-8)
  - [x] Exam Schedule, tests, and date specific lecture replacement (AC-4, AC-8)
  - [x] Private marks, calculations, and responsive states (AC-1, AC-5, AC-6, AC-8)
- [x] Verify it: `/check verify Schedule`
- [x] Test it: `/test Schedule`
      Spec [0001](../specs/0001-schedule/index.md)
      Code [app/dashboard/schedule](../app/dashboard/schedule)

## Slice 2: Practice that adds up

### 2. XP, leagues, badges and the weekly championship · in-progress

Students earn XP for focus, learned topics, a higher CGPA and a weekly online test made from previous years' questions. Levels, weekly leagues and a few badges show the result in Practice and Profile.
**Done when:** Every student has a level that only grows, each series has weekly leagues, and a championship based on the coming exams runs each Friday, and a student can add their results to see their CGPA.

- [x] Design it (spec): `/architect XP, leagues, badges and the weekly championship`
- [ ] Build it: `/develop XP, leagues, badges and the weekly championship`
  - [x] XP and levels on Profile (AC-1, AC-2, AC-3, AC-4)
  - [x] Leagues for each series and the department (AC-13, AC-14, AC-15, AC-16)
  - [x] Question bank with questions for 2-2 (AC-5, AC-12)
  - [x] All semesters, results and CGPA (AC-20, AC-21)
  - [x] Question bank for every student as a beta: practice, mock tests, reports and fixes (AC-22, AC-23, AC-24, AC-25, AC-26, AC-27)
  - [x] Read a whole paper or topic, save questions, try the wrong ones again, and search their semester (AC-28, AC-29)
  - [ ] Weekly championship, from the paper to the results (AC-6, AC-7, AC-8, AC-9, AC-10, AC-11)
  - [ ] Badges, notifications, guides and hints (AC-17, AC-18, AC-19)
- [ ] Verify it: `/check verify XP, leagues, badges and the weekly championship`
- [ ] Test it: `/test XP, leagues, badges and the weekly championship`
      Spec [0003](../specs/0003-xp-leagues-badges/index.md)
      Code [lib/xp](../../lib/xp)

## Slice 3: Learn from each other

### 3. Tutoring between students · in-progress

Students post what they want to be taught, and students of the same or an older series bid. Verified tutors get free bids, and anyone can buy more or subscribe. It stays hidden until it is all finished.
**Done when:** A student can post, choose a tutor and rate them, a tutor can be verified from their grade sheets and buy bids, and the feature is switched on for everyone.

- [x] Design it (spec): `/architect Tutoring between students`
- [ ] Build it: `/develop Tutoring between students`
  - [x] The wall, from a request to a chosen tutor, with a bid balance (AC-1, AC-2, AC-3, AC-5, AC-6, AC-7, AC-17, AC-20, AC-21)
  - [ ] Grade sheets, verified tutors and their free bids (AC-8, AC-11, AC-13, AC-14, AC-15, AC-16)
  - [ ] Tutor pages and asking one tutor directly (AC-4, AC-12)
  - [ ] Packs and the subscription, first with a test payment and then with bKash (AC-9, AC-10)
  - [ ] Ratings, reports, notifications and guides (AC-18, AC-19, AC-22)
- [ ] Verify it: `/check verify Tutoring between students`
- [ ] Test it: `/test Tutoring between students`
      Spec [0004](../specs/0004-tutoring/index.md)

### 4. Notes · in-progress

Students share their notes by course, with the slides, books and videos that go with them. Most are free and live on Google Drive. An owner can also sell one, and then the pages are encrypted, open only in the app and carry the reader's roll number.
**Done when:** A student can share a free note, sell a paid one, and buy one from someone else, and nobody can open or download pages they did not pay for.

- [x] Design it (spec): Notes
- [x] Build it: `/develop Notes`
  - [x] Free notes, links and the list (AC-1, AC-9, AC-10, AC-11)
  - [x] Paid notes: pages, encryption, the reader and buying (AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-12)
  - [x] The bell and guides (AC-8, AC-13)
- [ ] Verify it: `/check verify Notes`
- [ ] Test it: `/test Notes`
      Spec [0005](../specs/0005-notes/index.md)
      Code [lib/notes](../../lib/notes)

## Slice 4: Learn it, then do it

### 5. Lessons · in-progress

Short narrated lessons on the course pages, one for each topic of the syllabus, as deep as past class tests and finals ask. Each has something to do and the real questions after it. Labs get lessons that prepare for the bench and the viva.
**Done when:** Every course of the semester has its lessons, a student has checked them, and the finals only need the short version of what was learned before.

- [x] Design it (spec): Lessons
- [ ] Build it: `/develop Lessons`
  - [x] One lesson from start to end, with its voice, playable, past questions and XP (AC-1 to AC-9)
  - [x] Lessons for the five theory courses, on their pages (AC-4 to AC-6, AC-11)
  - [x] Lessons for the four sessionals, with a viva (AC-10)
  - [ ] A student reads the lessons of each course before its first class test
  - [ ] Bring back finished lessons after a few days
- [ ] Verify it: `/check verify Lessons`
- [ ] Test it: `/test Lessons`
      Spec [0006](../specs/0006-lessons/index.md)
      Code [lib/lessons](../../lib/lessons)

## Legend

`in-progress` means the feature has a confirmed spec and is ready to build. Beta includes app verification and tests. The spec holds the detailed requirements and build tasks.
