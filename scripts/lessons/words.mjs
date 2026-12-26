// Prints what the voice has to say in every lesson, for voice.py.
import { load } from "./project.mjs";

const { written } = await load("data/lessons/index.ts");
const { VOICE } = await load("lib/lessons/types.ts");
console.log(
  JSON.stringify(
    written.map(({ id, scenes }) => ({
      id,
      voice: VOICE,
      scenes: scenes.map((scene) => ({
        id: scene.id,
        lines: scene.lines.map(({ say }) => ({ say })),
      })),
    })),
  ),
);
