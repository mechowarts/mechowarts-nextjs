import type { Lesson } from "@/lib/lessons/types";
import dcGenerator from "./lab-dc-generator";
import dcMotor from "./lab-dc-motor";
import inductionVfd from "./lab-induction-vfd";
import positionControl from "./lab-position-control";
import servo from "./lab-servo";
import stepper from "./lab-stepper";
import synchronous from "./lab-synchronous";
import transformerTests from "./lab-transformer-tests";

/** The lessons of EEE 2288, in the order of its experiments. */
export const lessons: Lesson[] = [
  dcMotor,
  dcGenerator,
  synchronous,
  inductionVfd,
  servo,
  stepper,
  positionControl,
  transformerTests,
];
