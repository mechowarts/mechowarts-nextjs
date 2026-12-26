import type { Play } from "../types";
import { plays as eee2287 } from "./eee-2287";
import { plays as eee2288 } from "./eee-2288";
import { plays as eee2297 } from "./eee-2297";
import { plays as math2227 } from "./math-2227";
import { plays as me2255 } from "./me-2255";
import { plays as me2256 } from "./me-2256";
import { plays as mte2205 } from "./mte-2205";
import { plays as mte2206 } from "./mte-2206";
import { plays as mte2210 } from "./mte-2210";

/** Things to play with, by lesson. The browser and the server both use them. */
export const plays: Record<string, Play> = {
  ...mte2205,
  ...me2255,
  ...eee2297,
  ...eee2287,
  ...math2227,
  ...mte2206,
  ...mte2210,
  ...eee2288,
  ...me2256,
};
