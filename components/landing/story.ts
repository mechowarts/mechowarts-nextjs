import curriculum from "@/data/curriculum.json";
import type { Course } from "./scene";

// Course names come from the syllabus, so the story can't drift from it.
function course(code: string): Course {
  const match = curriculum.find((item) => item.code === code);
  if (!match) throw new Error(`${code} is missing from the curriculum`);
  return { code, title: match.title };
}

export const courses = {
  lab: course("MTE 1102"),
  sensors: course("MTE 2205"),
  motors: course("EEE 2287"),
  micro: course("MTE 3103"),
  training: course("MTE 3100"),
  vision: course("MTE 4103"),
  project: course("MTE 4200"),
  robotics: course("MTE 4205"),
  economics: course("Hum 2127"),
};

// Students take one elective in each fourth-year term.
export const credits = [
  ...curriculum.filter((item) => !item.elective),
  ...["4-1", "4-2"].map((level) =>
    curriculum.find((item) => item.elective && item.level === level)!,
  ),
].reduce((total, item) => total + item.credits, 0);

export const roads = [
  {
    name: "Robotics",
    story: `Arif joins a robotics lab. The kinematics from ${courses.robotics.code} now steer a gripper gentle enough for fragile fruit.`,
  },
  {
    name: "Research",
    story: `His ${courses.project.code} project leaves him with a question, so he starts graduate research: how little pressure does it take to hold a strawberry?`,
  },
  {
    name: "Industry",
    story: `He liked the factory floor during ${courses.training.title}, so he goes back. He’s reading sensors again, this time on a production line.`,
  },
  {
    name: "Startup",
    story: `Arif, Niloy and Samir build a low-cost sorting machine for local fruit growers. ${courses.economics.title} turns out to be useful after all.`,
  },
];
