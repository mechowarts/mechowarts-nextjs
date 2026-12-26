import type { Lesson } from "@/lib/lessons/types";
import analogousCircuits from "./analogous-circuits";
import analogousSystems from "./analogous-systems";
import bodeStability from "./bode-stability";
import convolution from "./convolution";
import differentialEquations from "./differential-equations";
import elementarySignals from "./elementary-signals";
import firstOrderCircuits from "./first-order-circuits";
import fourierSeries from "./fourier-series";
import fourierTransform from "./fourier-transform";
import laplaceCircuits from "./laplace-circuits";
import laplaceTransform from "./laplace-transform";
import linearTimeInvariant from "./linear-time-invariant";
import modulationMultiplexing from "./modulation-multiplexing";
import periodicResponse from "./periodic-response";
import signalOperations from "./signal-operations";
import signalTypes from "./signal-types";
import stateVariables from "./state-variables";
import systemProperties from "./system-properties";
import transferFunction from "./transfer-function";

/** The lessons of EEE 2297, in the order of its syllabus. */
export const lessons: Lesson[] = [
  signalTypes,
  signalOperations,
  elementarySignals,
  linearTimeInvariant,
  systemProperties,
  firstOrderCircuits,
  differentialEquations,
  convolution,
  stateVariables,
  fourierSeries,
  periodicResponse,
  fourierTransform,
  laplaceTransform,
  laplaceCircuits,
  transferFunction,
  bodeStability,
  modulationMultiplexing,
  analogousSystems,
  analogousCircuits,
];
