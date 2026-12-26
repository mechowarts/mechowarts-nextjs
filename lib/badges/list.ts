/** The badges in the order they are shown. The database keeps the `id`. */
export const badges = [
  {
    id: "first-fit",
    name: "First fit",
    todo: "Learn your first topic",
  },
  {
    id: "part-complete",
    name: "Part complete",
    todo: "Learn every topic of one theory",
  },
  {
    id: "full-assembly",
    name: "Full assembly",
    todo: "Learn every topic of every theory in a semester",
  },
  {
    id: "ready-early",
    name: "Ready early",
    todo: "Learn every topic of a class test before its day",
  },
  {
    id: "ten-hours",
    name: "Ten hours",
    todo: "Focus for 10 hours in total",
  },
  {
    id: "hundred-hours",
    name: "Hundred hours",
    todo: "Focus for 100 hours in total",
  },
  {
    id: "ten-steady-weeks",
    name: "Ten steady weeks",
    todo: "Focus on four days a week, in any ten weeks",
  },
  {
    id: "contender",
    name: "Contender",
    todo: "Answer at least half of a championship",
  },
  {
    id: "full-marks",
    name: "Full marks",
    todo: "Get everything right in a championship",
  },
  {
    id: "champion",
    name: "Champion",
    todo: "Come first in a championship of five or more",
  },
  {
    id: "titanium",
    name: "Titanium",
    todo: "Reach the Titanium league",
  },
  {
    id: "inspector",
    name: "Inspector",
    todo: "Check 25 questions",
  },
] as const;

export type BadgeId = (typeof badges)[number]["id"];
