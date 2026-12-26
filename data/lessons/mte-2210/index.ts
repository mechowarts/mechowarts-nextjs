import convolution from "./convolution";
import dcMotorModel from "./dc-motor-model";
import type { Lesson } from "@/lib/lessons/types";
import massSpringDamper from "./mass-spring-damper";
import proteus from "./proteus";
import python from "./python";
import pythonData from "./python-data";
import rlc from "./rlc";
import simulink from "./simulink";
import stability from "./stability";
import systemModels from "./system-models";

/** The lessons of MTE 2210, in the order of its syllabus. */
export const lessons: Lesson[] = [
  systemModels,
  massSpringDamper,
  rlc,
  dcMotorModel,
  simulink,
  convolution,
  stability,
  python,
  pythonData,
  proteus,
];
