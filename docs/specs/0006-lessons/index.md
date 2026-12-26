# 0006. Lessons

**Date**: 2026-12-26
**Status**: In Progress (all courses of semester 2-2 have their lessons, students have not used them yet)

## Summary

Short narrated lessons for every course of a semester, on the page of the course. Each one teaches a topic of the syllabus, as deep as past class tests and finals ask for it. A lesson is drawn by the browser and only its voice is a file, so a semester of them fits in free storage. It stops to ask questions, gives things to play with and to solve, and ends with the real questions of the bank. Sessionals get lessons for the bench and the board viva.

## Requirements

**User stories**:

- As a student, I want to learn a topic from the syllabus in a few minutes, as deep as my exams go and not deeper.
- As a student, I want the same lesson to serve my class test and my final, so that I don't start again.
- As a student, I want to be ready for the board viva and the lab final before I walk in.
- As a student, I want learning to feel like doing something, and to see it add up.

**Acceptance criteria**:

- **AC-1**: A lesson plays, pauses, jumps by sentence and by part, changes speed, and shows its words. It works by keyboard, at 320px wide, in dark mode, without sound, and with reduced motion.
- **AC-2**: No word of the voice is cut off: not at the start of a line, not after a pause or a jump, and not after a question. A check listens to the finished file and fails when one is.
- **AC-3**: A lesson uses at most 260 KB a minute.
- **AC-4**: A lesson covers topics of the syllabus, in the words of the syllabus, and says how often and for how many marks exams asked for them.
- **AC-5**: Class tests and finals share the lesson. Their past questions are kept apart, because they ask in different ways. A lesson that only finals need says so in the list.
- **AC-6**: Every lesson stops to ask, and has practice with new numbers each time. Where a slider teaches something, there is something to play with.
- **AC-7**: Each finished step pays XP once and says so there. The course page does not. The server checks what a computer can check.
- **AC-8**: Past questions come from the question bank. Neither their texts nor their answers are in the repository.
- **AC-9**: Once a lesson was watched, it opens at its short version, which is enough to remember it before a final.
- **AC-10**: Each experiment of a sessional has a lesson with what to do, what goes wrong, and questions of the board to answer aloud.
- **AC-11**: The lessons of a course are on its page, by chapter, with the next one in reach.
- **AC-12**: A finished lesson comes back for a minute after 3, 10 and 30 days: its short version, and two questions with new numbers. Each time pays XP once. Being late costs nothing, and a lesson never waits more than once.

## Decision

**Chosen option**: draw the lesson in the browser and store only the voice.

| Option                               | A 3 minute lesson | 137 lessons | Playables inside | Changing a word           |
| ------------------------------------ | ----------------- | ----------- | ---------------- | ------------------------- |
| MP4 files that we host               | 15 to 30 MB       | 2 to 4 GB   | No               | Render again              |
| MP4 files on YouTube                 | 0                 | 0           | No               | Upload again, new address |
| **Drawn in the browser, voice only** | about 0.5 MB      | 74 MB       | Yes              | Record one line again     |

It is also sharp on every screen, follows dark mode, can be read by a screen reader, and uses little mobile data. The price is that a lesson can't be sent to someone as a video file.

**Where files live**: `public/lessons`, served by Vercel. Move them to a free bucket such as Cloudflare R2 when they pass 150 MB, because every version stays in git forever. Only `track.src` in `lib/lessons/data.ts` changes.

## How deep a lesson goes

The first plan made lessons for single class tests, by teacher and date. That was wrong: teachers change, and a lesson for one test leaves holes for the final. Now the syllabus says **what** a lesson is about, and all past questions together say **how deep** it goes:

1. What papers ask again and again is taught fully.
2. What they ask rarely gets a line or two, or a row in a table.
3. What nobody asked is left out, unless the rest makes no sense without it.
4. A topic that has too many marks for one lesson is split into two.

Class tests ask few and long questions, finals ask many parts of 2 to 5 marks. The lesson is the same for both. Only `past` keeps them apart.

## A lesson

A lesson is data in `data/lessons/<course>/<id>.ts`: words, drawings, questions. Nothing in it is a component, so every lesson looks and works the same. [Writing a lesson](writing.md) has the rules, and `lib/lessons/types.ts` the shapes.

| Step           | What happens                                                                      | XP  | Checked by  |
| -------------- | --------------------------------------------------------------------------------- | --- | ----------- |
| Watch          | Four to six scenes, two to three minutes, with stops that ask something           | 10  | The browser |
| Practise       | A play with goals where it helps, then five to seven tasks. Wrong ones come back  | 20  | The server  |
| Write, or Viva | An answer on paper with a marking guide. In a sessional, questions answered aloud | 20  | The student |
| Past questions | Real ones from the bank, those of class tests and of finals apart. A lab has none |     |             |
| Again          | After 3, 10 and 30 days: the short version, then two of the tasks                 | 5   | The server  |

- Numbers in the practice come from a seed. The server makes the same questions again from it, and checks the answers before it pays.
- `lesson_steps` holds `roll`, `lesson`, `step` and `earned_on`, one row for each step. `xp_daily` counts it as `lesson`. It does not count in a league, for the same reason as topics: students can mark it themselves.
- `lesson_reviews` holds `roll`, `lesson`, `round` and `done_on`, one row for each time a lesson came back and was done. `lib/lessons/reviews.ts` works out what is due: round 1 three days after the last step, round 2 ten days after round 1 was done, round 3 thirty days after round 2. Then it stays done. Days are those of Dhaka.
- The course page lists what is due above the chapters, three at most. `&lesson=<id>&again=1` opens it. When the lesson is not due, this address shows the whole lesson.
- The seed also decides which two tasks are asked, so the server knows what to check. A lesson without tasks asks two questions of its viva. At the moment every lesson has tasks.
- `data/lessons/chapters.ts` says where each chapter of a course begins on its page.
- The first lesson, `equation-to-circuit`, has a stage and circuits of its own in `components/lessons/`.

`node scripts/lessons/check.mjs` finds mistakes in all lessons: topics that are not in the syllabus, lines that are too long, cues to parts that don't exist, words that leave a drawing or lie on each other, plays that can't be won, questions without a right answer. With `--sheet` it draws every line on one picture. The tests run the same checks.

### The voice

Kokoro (free, Apache 2.0) runs on our own computer. Three things used to cut off the first word, and each has its own answer:

| Cause                                             | Answer                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| The voice engine trims silence and soft sounds    | Trimming is off, and 0.12 s around the sound is kept                                        |
| Each scene starts its own file, which takes time  | One track for the lesson. The picture follows its clock                                     |
| Headphones wake up late, or play goes on mid word | 1 s of quiet first, 0.65 s between lines. Going on starts a line again, half a second early |

After recording, a second program (Whisper) listens to the finished file and compares every line. The tests fail when the words changed and nobody recorded them again. The voice says some names wrong by itself, such as Cauchy, EMF or phasor. `SOUNDS` in `voice.py` tells it how they sound, so the words of a lesson stay normal English.

```bash
# Once: the voice, the listener and ffmpeg, outside the repository
python -m venv ~/.cache/mechowarts-voice/env
~/.cache/mechowarts-voice/env/Scripts/python -m pip install kokoro-onnx soundfile faster-whisper imageio-ffmpeg
# kokoro-v1.0.onnx and voices-v1.0.bin go in ~/.cache/mechowarts-voice, from
# github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

# Records what is new or changed, then listens to it. A lesson takes about a minute.
~/.cache/mechowarts-voice/env/Scripts/python scripts/lessons/voice.py
# Only listens to one again
~/.cache/mechowarts-voice/env/Scripts/python scripts/lessons/voice.py <id> --check
```

## The lessons

Semester 2-2, 137 in all:

| Course                                     | Lessons |
| ------------------------------------------ | ------- |
| MTE 2205 Sensors and Instrumentations      | 19      |
| ME 2255 Manufacturing Processes            | 25      |
| EEE 2297 Signals and Linear Systems        | 19      |
| EEE 2287 Electro-Mechanical Systems        | 20      |
| Math 2227 Complex Variables                | 20      |
| MTE 2206 Sensors and Instrumentations, lab | 8       |
| MTE 2210 Modeling and Simulation, lab      | 10      |
| EEE 2288 Electro-Mechanical Systems, lab   | 8       |
| ME 2256 Manufacturing Processes, lab       | 8       |

The labs follow what earlier series did, from their manuals and reports. Teachers may change that, so a lesson that rests on older reports says so. No sentence, problem or picture of a senior, a teacher or a past paper is in a lesson.

Every lesson was written and then checked a second time by someone who had not written it: formulas and numbers worked out again, and every picture looked at. That was done by AI, not by a teacher.

## Build plan

1. **Done.** One lesson from start to end: voice, player, playable, written answer, past questions, XP.
2. **Done.** Lessons for all theory courses and sessionals of the semester, on the course pages.
3. A student of the series, and a teacher if one agrees, read the lessons of a course before its first class test.
4. **Done.** A finished lesson comes back for a minute after 3, 10 and 30 days (AC-12).

## Follow-up

- [ ] A way to say "something is wrong here" on a lesson, like the one on questions.
- [ ] English or Bangla for the voice. The words and the voice are apart, so a second language is a second file.
- [ ] Offer the lessons of a class test on Today, once its topics are known.
