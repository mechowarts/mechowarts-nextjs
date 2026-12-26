import type { Lesson } from "@/lib/lessons/types";
import alternator from "./alternator";
import bldcMotor from "./bldc-motor";
import dcGenerator from "./dc-generator";
import dcMotor from "./dc-motor";
import dcSpeedBraking from "./dc-speed-braking";
import dcStarter from "./dc-starter";
import driveSelection from "./drive-selection";
import electromagneticPrinciple from "./electromagnetic-principle";
import generatorVoltage from "./generator-voltage";
import inductionMotor from "./induction-motor";
import inductionStartingSpeed from "./induction-starting-speed";
import inductionTorque from "./induction-torque";
import servoMotionControl from "./servo-motion-control";
import singlePhaseInduction from "./single-phase-induction";
import specialMotors from "./special-motors";
import stepperMotor from "./stepper-motor";
import synchronousExcitation from "./synchronous-excitation";
import synchronousMotor from "./synchronous-motor";
import transformerCircuit from "./transformer-circuit";
import transformerLoad from "./transformer-load";

/** The lessons of EEE 2287, in the order of its syllabus. */
export const lessons: Lesson[] = [
  driveSelection,
  electromagneticPrinciple,
  transformerLoad,
  transformerCircuit,
  dcGenerator,
  generatorVoltage,
  dcMotor,
  dcStarter,
  dcSpeedBraking,
  bldcMotor,
  inductionMotor,
  inductionTorque,
  inductionStartingSpeed,
  singlePhaseInduction,
  alternator,
  synchronousMotor,
  synchronousExcitation,
  stepperMotor,
  servoMotionControl,
  specialMotors,
];
