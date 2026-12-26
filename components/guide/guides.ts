import { locate } from "@/components/dashboard/places";

export type GuideStep = {
  /** What to light up. The first match on screen is used. */
  target: string;
  title: string;
  text: string;
};

const search = '[data-guide="search"]';
const person = '[data-guide="person"]';

/**
 * What to point at on the first visit to each page. Four steps at most, only
 * about things the page can't say by itself. A step whose target isn't on the
 * page is skipped.
 */
export const guides: Record<string, GuideStep[]> = {
  Today: [
    {
      target: 'nav[aria-label="Main menu"]',
      title: "Everything is in five places",
      text: "The coloured one is open. Its pages are in the bar at the top.",
    },
    {
      target: '[data-guide="plan"]',
      title: "Start here each day",
      text: "The next thing that matters, and one button to begin.",
    },
    {
      target: '[data-guide="machine"]',
      title: "Your semester is a machine",
      text: "Each course is a part. It fills as you learn topics and attend labs.",
    },
    {
      target: 'a[href="/dashboard/profile"]',
      title: "This is you",
      text: "Your profile, dark mode and signing out are behind your picture.",
    },
  ],
  Theories: [
    {
      target: '[data-guide="course"]',
      title: "Open a course",
      text: "Its slides, books, syllabus and your progress are inside.",
    },
    {
      target: 'button[aria-label="Semester"]',
      title: "Look at another semester",
      text: "All eight are here, from the first to the last.",
    },
  ],
  Sessionals: [
    {
      target: '[data-guide="course"]',
      title: "Open a sessional",
      text: "On Today, its part fills with each lab you attend.",
    },
  ],
  Notes: [
    {
      target: '[data-guide="add-note"]',
      title: "Share your notes",
      text: "A Google Drive link is enough. Add the slides and videos that go with them.",
    },
    {
      target: '[data-guide="note"]',
      title: "Open one",
      text: "The slides, books and videos that go with it are inside.",
    },
    {
      target: '[data-guide="notes-view"]',
      title: "Yours are here",
      text: "Everything you added, in one list.",
    },
  ],
  "Open notes": [
    {
      target: '[data-guide="buy"]',
      title: "Look first, then pay",
      text: "The first page is free to see. You pay the owner with bKash, and the rest opens when they confirm it.",
    },
    {
      target: '[data-guide="note-links"]',
      title: "More on the same topic",
      text: "Slides, books and videos the owner chose.",
    },
  ],
  "Report cover": [
    {
      target: '[data-guide="cover-course"]',
      title: "Start with the course",
      text: "Its teachers, your last lab and your next one fill in by themselves.",
    },
    {
      target: '[data-guide="cover-more"]',
      title: "Several reports to hand in?",
      text: "Add each experiment and download all the covers in one file.",
    },
    {
      target: '[data-guide="cover-report"]',
      title: "Skip joining files by hand",
      text: "Choose your finished report and the cover becomes its first page.",
    },
  ],
  "All semesters": [
    {
      target: '[data-guide="add-results"]',
      title: "Add your results",
      text: "Choose the grade of each course. Your GPA and CGPA are worked out for you, and only you see them.",
    },
    {
      target: '[data-guide="semester-row"]',
      title: "A higher CGPA pays the most",
      text: "Each semester that raises it earns at least 2,000 XP. A lower one never takes any away.",
    },
  ],
  Course: [
    {
      target: '[data-guide="course-tools"]',
      title: "Study this course",
      text: "Start focus counts your time towards it. Tick the topics you know in the syllabus, and they fill your machine.",
    },
    {
      target: '[data-guide="lesson"]',
      title: "Short lessons",
      text: "They cover the syllabus, as deep as past class tests and finals ask.",
    },
    {
      target: '[data-guide="again"]',
      title: "Lessons come back",
      text: "After 3, 10 and 30 days. A quick look then keeps them until the exam.",
    },
    {
      target: '[aria-label="Lecture slides"]',
      title: "Slides of your teachers",
      text: "Open a chapter and set your progress on a slide. Done ticks its topics too.",
    },
  ],
  "Focus timer": [
    {
      target: 'button[aria-label="Studying for"]',
      title: "Pick a course",
      text: "Your time is added to it.",
    },
    {
      target: '[aria-label="Session length"]',
      title: "Choose how long",
      text: "Even the shortest session earns today’s focus day.",
    },
    {
      target: '[data-guide="timer"]',
      title: "Then start",
      text: "The timer keeps going while you use other pages.",
    },
  ],
  "Open lesson": [
    {
      target: '[data-guide="lesson-stage"]',
      title: "Watch, then answer",
      text: "It stops now and then to ask you something. The words are below the drawing, so you can watch without sound.",
    },
    {
      target: '[data-guide="lesson-steps"]',
      title: "Then do it yourself",
      text: "Practise it, write an answer, and try the questions of past papers. A topic is ticked in your syllabus once all its lessons are done.",
    },
  ],
  "Question bank": [
    {
      target: '[data-guide="practise"]',
      title: "Practise one at a time",
      text: "Answer, then see the solution. You go on from where you stopped.",
    },
    {
      target: '[data-guide="take-test"]',
      title: "Or test yourself",
      text: "A quick test, a written one, or a whole past paper, against the clock.",
    },
    {
      target: '[data-guide="question-views"]',
      title: "Help make it right",
      text: "Reported lists what students think is wrong. Fix one and you earn XP.",
    },
  ],
  "Reading questions": [
    {
      target: '[data-guide="show-solutions"]',
      title: "Read with or without solutions",
      text: "Open them all here, or one by one under each question.",
    },
  ],
  "One question": [
    {
      target: '[data-guide="read-all"]',
      title: "Read them all at once",
      text: "See the whole paper or topic on one page, with the solutions closed.",
    },
    {
      target: '[data-guide="save"]',
      title: "Save it for later",
      text: "It waits for you on the page of its course. Only you see it.",
    },
    {
      target: '[data-guide="report"]',
      title: "Does it look wrong?",
      text: "Say what is wrong. Another student looks at it, and you earn XP once it is fixed.",
    },
  ],
  Championship: [
    {
      target: '[data-guide="championship-covers"]',
      title: "Practise what comes up",
      text: "The paper is made from the question bank. Each row opens the questions it can take.",
    },
    {
      target: '[data-guide="championship-rules"]',
      title: "Once a week, once each",
      text: "Pick a quiet moment on Friday evening. The time runs on when you leave the page.",
    },
    {
      target: '[data-guide="championship-results"]',
      title: "Learn from the last one",
      text: "Open a Friday to see its first ten and every solution.",
    },
  ],
  Leagues: [
    {
      target: '[data-guide="league"]',
      title: "Only this week counts",
      text: "Everyone starts from zero on Saturday. The top fifth moves up a league.",
    },
    {
      target: '[data-guide="league-view"]',
      title: "Your series, or everyone",
      text: "The department table compares every series on the same things.",
    },
  ],
  Stats: [
    {
      target: '[aria-labelledby="days-title"]',
      title: "Your week in focus",
      text: "One bar for each day you finished a session.",
    },
    {
      target: '[data-guide="by-course"]',
      title: "Where the time went",
      text: "Pick a course on the timer to see it here.",
    },
  ],
  Calendar: [
    {
      target: ".page-toolbar",
      title: "Move through the semester",
      text: "Change the week, the view, or filter to one course.",
    },
    {
      target: '[data-guide="attendance"]',
      title: "You count as present",
      text: "Missed a class? Tap its tick to mark yourself absent.",
    },
    {
      target: '[aria-label="Mark attendance in bulk"]',
      title: "Missed a few?",
      text: "Mark several classes at once from here.",
    },
  ],
  Timetable: [
    {
      target: '[aria-label="Timetable"]',
      title: "The normal week",
      text: "This is the plan without holidays or changes. The calendar has those.",
    },
    {
      target: '[data-guide="view"]',
      title: "Prefer a list?",
      text: "Switch between the grid and a list.",
    },
  ],
  "Class tests": [
    {
      target: '[data-guide="test"]',
      title: "Open a test",
      text: "See its topics, and add your marks when you get them.",
    },
    {
      target: '[data-guide="averages"]',
      title: "Your averages",
      text: "Worked out from the marks you add. Only you can see them.",
    },
  ],
  "Lab finals": [
    {
      target: '[data-guide="lab-finals"]',
      title: "Two groups, two dates",
      text: "Find your half of the series, first 30 or second 30.",
    },
  ],
  "Semester exams": [
    {
      target: '[data-guide="final"]',
      title: "Open an exam",
      text: "Each one shows how many days are left. Open it for the details.",
    },
  ],
  Chat: [
    {
      target: '[aria-label="Conversations"]',
      title: "Your series is on top",
      text: "Below it are your groups and everyone you can message.",
    },
    {
      target: '[data-guide="new-group"]',
      title: "Make a group",
      text: "Good for a lab team or a project.",
    },
  ],
  Students: [
    {
      target: search,
      title: "Find a classmate",
      text: "Search by name, roll or blood group. Only students who share their profile are here, but everyone is in Chat.",
    },
    {
      target: person,
      title: "Open a person",
      text: "See what they share with you, and message them.",
    },
  ],
  Teachers: [
    {
      target: search,
      title: "Find a teacher",
      text: "Search by name or office, or show one rank.",
    },
    {
      target: person,
      title: "Open a teacher",
      text: "Their phone, email and office are inside.",
    },
  ],
  Staff: [
    {
      target: person,
      title: "Open a person",
      text: "How to reach them is inside.",
    },
  ],
  "My profile": [
    {
      target: '[data-guide="audience"]',
      title: "You decide who sees you",
      text: "Choose Only me to stay off the Students page.",
    },
    {
      target: '[data-guide="badges"]',
      title: "Badges stay yours",
      text: "Each one says how to earn it. Only you see them.",
    },
    {
      target: '[data-guide="settings"]',
      title: "Settings live here",
      text: "Dark mode, these guides and signing out.",
    },
  ],
  Questions: [
    {
      target: '[data-guide="add-questions"]',
      title: "Add questions here",
      text: "Write one yourself, or import many from a file. They can be used right away.",
    },
    {
      target: '[data-guide="questions"]',
      title: "Fix what is wrong",
      text: "Open a question to see its answer, correct it, or retire it so it isn’t used.",
    },
  ],
  Semesters: [
    {
      target: '[data-guide="semester"]',
      title: "The semester at a glance",
      text: "Change its dates, start it or end it from here.",
    },
    {
      target: '[data-guide="semester-courses"]',
      title: "Courses and teachers",
      text: "A dashed card still needs a teacher. Open one to change it.",
    },
  ],
  Users: [
    {
      target: '[aria-labelledby="waiting-title"]',
      title: "New students wait here",
      text: "Check the name and roll before you approve.",
    },
    {
      target: '[data-guide="roles"]',
      title: "Who runs each series",
      text: "Give a student the role of representative or content manager.",
    },
  ],
  "Course teachers": [
    {
      target: person,
      title: "Open a teacher",
      text: "Link a RUET profile to show their picture everywhere.",
    },
  ],
};

/** Shown while a page of that place loads. */
const hints: Record<string, string[]> = {
  Today: [
    "Learn a topic and its part of your machine fills up.",
    "Focus on four of the last seven days to meet your goal.",
  ],
  Courses: [
    "Start focus on a course page counts your time towards that course.",
    "Mark a slide as done and its topics fill your machine.",
    "Classmates share their notes under Notes.",
    "Add your results after each semester to see your CGPA.",
  ],
  Practice: [
    "One finished session is enough for a focus day.",
    "The timer keeps going while you use other pages.",
    "A quiet week never moves you down a league.",
    "The championship is on Friday, from 8 PM to 10 PM. It takes 25 minutes.",
    "Found a wrong answer in the question bank? Report it and earn XP.",
    "A quick test has ten questions and takes fifteen minutes.",
    "Read a whole past paper on one page before you take it as a test.",
  ],
  Calendar: [
    "You count as present unless you mark yourself absent.",
    "Only you can see the marks you add.",
  ],
  People: [
    "Search a blood group to find students who share it.",
    "Tap a person to see how to reach them.",
  ],
  Chat: ["Make a group for your lab team or project."],
  Profile: [
    "You can share each detail with a different group of people.",
    "Dark mode is in the settings on your profile.",
  ],
};

/** The name of the guide for an address. An open course has its own. */
export function guideName(address: string) {
  const { place, tab, params } = locate(address);
  if (tab?.label === "Notes")
    return params.get("note") ? "Open notes" : "Notes";
  // Nothing should pop up over a test while its time runs.
  if (tab?.label === "Question bank" && params.get("test")) return "Test";
  if (tab?.label === "Question bank" && params.get("read"))
    return "Reading questions";
  if (
    tab?.label === "Question bank" &&
    (params.get("n") || params.get("question"))
  )
    return "One question";
  // Going over a lesson again takes two minutes and explains itself.
  if (place?.label === "Courses" && params.get("lesson"))
    return params.get("again") ? "" : "Open lesson";
  if (place?.label === "Courses" && params.get("course")) return "Course";
  return tab?.label ?? place?.label ?? "";
}

/** One hint about the place being opened. It changes every minute. */
export function hintFor(address: string, now: number) {
  const options = hints[locate(address).place?.label ?? "Today"] ?? hints.Today;
  return options[Math.floor(now / 60_000) % options.length];
}
