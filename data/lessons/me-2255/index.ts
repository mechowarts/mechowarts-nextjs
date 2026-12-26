import type { Lesson } from "@/lib/lessons/types";
import abrasiveUltrasonic from "./abrasive-ultrasonic";
import arcWelding from "./arc-welding";
import castingDefects from "./casting-defects";
import centrifugalCasting from "./centrifugal-casting";
import chipFormation from "./chip-formation";
import cncAutomation from "./cnc-automation";
import deepDrawing from "./deep-drawing";
import dieCasting from "./die-casting";
import drilling from "./drilling";
import gasWelding from "./gas-welding";
import lathe from "./lathe";
import manufacturingTypes from "./manufacturing-types";
import milling from "./milling";
import mouldingSand from "./moulding-sand";
import nontraditionalMachining from "./nontraditional-machining";
import patterns from "./patterns";
import plasticForming from "./plastic-forming";
import plastics from "./plastics";
import pressWorking from "./press-working";
import resistanceThermitWelding from "./resistance-thermit-welding";
import sandMould from "./sand-mould";
import shaping from "./shaping";
import toolLife from "./tool-life";
import turning from "./turning";
import weldingDefects from "./welding-defects";

/** The lessons of ME 2255, in the order of its syllabus. */
export const lessons: Lesson[] = [
  manufacturingTypes,
  patterns,
  sandMould,
  mouldingSand,
  dieCasting,
  centrifugalCasting,
  castingDefects,
  gasWelding,
  arcWelding,
  weldingDefects,
  resistanceThermitWelding,
  pressWorking,
  deepDrawing,
  chipFormation,
  toolLife,
  lathe,
  turning,
  milling,
  drilling,
  shaping,
  nontraditionalMachining,
  abrasiveUltrasonic,
  cncAutomation,
  plastics,
  plasticForming,
];
