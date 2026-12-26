import type { Lesson } from "@/lib/lessons/types";
import labview from "./lab-labview";
import labviewSignals from "./lab-labview-signals";
import optoSpeed from "./lab-opto-speed";
import rtd from "./lab-rtd";
import samplingFilters from "./lab-sampling-filters";
import summingAmplifier from "./lab-summing-amplifier";
import trainer from "./lab-trainer";
import voltageToCurrent from "./lab-voltage-to-current";

/** The lessons of MTE 2206, in the order of its syllabus. */
export const lessons: Lesson[] = [
  trainer,
  rtd,
  optoSpeed,
  summingAmplifier,
  voltageToCurrent,
  labview,
  labviewSignals,
  samplingFilters,
];
