import cnc from "./cnc";
import type { Lesson } from "@/lib/lessons/types";
import foundry from "./foundry";
import furnace from "./furnace";
import gasSoldering from "./gas-soldering";
import handTools from "./hand-tools";
import latheShaper from "./lathe-shaper";
import millingDrilling from "./milling-drilling";
import welding from "./welding";

/** The lessons of ME 2256, in the order of its syllabus. */
export const lessons: Lesson[] = [
  foundry,
  furnace,
  handTools,
  latheShaper,
  millingDrilling,
  cnc,
  welding,
  gasSoldering,
];
