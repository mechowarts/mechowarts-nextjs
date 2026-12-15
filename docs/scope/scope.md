# Scope: Mechowarts

Student portal for the Department of Mechatronics Engineering at RUET.

**Build approach:** Tracer Bullet (build one thin path through data, access, and pages before expanding).
**Workflow:** Beta (verify the app and add tests after building).

_These are recommendations to keep your build orderly. You can skip anything that does not fit._

## At a glance

| #   | Feature  | Phase   | Status |
| --- | -------- | ------- | ------ |
| 1   | Schedule | Slice 1 | done   |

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

## Legend

`in-progress` means the feature has a confirmed spec and is ready to build. Beta includes app verification and tests. The spec holds the detailed requirements and build tasks.
