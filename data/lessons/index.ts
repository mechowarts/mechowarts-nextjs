import type { Lesson } from "@/lib/lessons/types";
import { lessons as eee2287 } from "./eee-2287";
import { lessons as eee2288 } from "./eee-2288";
import { lessons as eee2297 } from "./eee-2297";
import { lessons as math2227 } from "./math-2227";
import { lessons as me2255 } from "./me-2255";
import { lessons as me2256 } from "./me-2256";
import { lessons as mte2205 } from "./mte-2205";
import { lessons as mte2206 } from "./mte-2206";
import { lessons as mte2210 } from "./mte-2210";

/** Every lesson. Those of a course are in the order of its syllabus. */
export const written: Lesson[] = [
  ...mte2205,
  ...me2255,
  ...eee2297,
  ...eee2287,
  ...math2227,
  ...mte2206,
  ...mte2210,
  ...eee2288,
  ...me2256,
];
