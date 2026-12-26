import type { Lesson } from "@/lib/lessons/types";
import activeFilters from "./active-filters";
import adc from "./adc";
import bandFilters from "./band-filters";
import dac from "./dac";
import displacementLvdt from "./displacement-lvdt";
import equationToCircuit from "./equation-to-circuit";
import flowSpeed from "./flow-speed";
import instrumentationAmplifier from "./instrumentation-amplifier";
import measurementErrors from "./measurement-errors";
import measurementSystem from "./measurement-system";
import opticalSensors from "./optical-sensors";
import piezoAccelerometer from "./piezo-accelerometer";
import sampling from "./sampling";
import smartSensors from "./smart-sensors";
import strainGauge from "./strain-gauge";
import telemetry from "./telemetry";
import temperatureSensors from "./temperature-sensors";
import timer555 from "./timer-555";
import virtualInstruments from "./virtual-instruments";

/** The lessons of MTE 2205, in the order of its syllabus. */
export const lessons: Lesson[] = [
  measurementSystem,
  measurementErrors,
  displacementLvdt,
  strainGauge,
  piezoAccelerometer,
  temperatureSensors,
  flowSpeed,
  opticalSensors,
  smartSensors,
  equationToCircuit,
  timer555,
  instrumentationAmplifier,
  activeFilters,
  bandFilters,
  dac,
  sampling,
  adc,
  virtualInstruments,
  telemetry,
];
