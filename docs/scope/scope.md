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
  - [ ] Weekly championship, from the paper to the results (AC-6, AC-7, AC-8, AC-9, AC-10, AC-11)
  - [ ] Badges, notifications, guides and hints (AC-17, AC-18, AC-19)
- [ ] Verify it: `/check verify XP, leagues, badges and the weekly championship`
- [ ] Test it: `/test XP, leagues, badges and the weekly championship`
      Spec [0003](../specs/0003-xp-leagues-badges/index.md)
      Code [lib/xp](../../lib/xp)

## Legend

`in-progress` means the feature has a confirmed spec and is ready to build. Beta includes app verification and tests. The spec holds the detailed requirements and build tasks.
