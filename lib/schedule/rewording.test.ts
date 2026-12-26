import { describe, expect, it } from "vitest";
import catalog from "@/data/curriculum.json";
import { rewordedTopics, sameTopic } from "./rewording";
import { splitSyllabus } from "./syllabus";

/** The moves as words, so a test can be read. */
function moves(before: string, after: string) {
  const names = (syllabus: string) =>
    new Map(
      splitSyllabus(syllabus).flatMap(({ title, topics }) =>
        topics.map(({ key, text }) => [key, title + "/" + text]),
      ),
    );
  const [old, now] = [names(before), names(after)];
  return [...rewordedTopics(before, after)].map(
    ([from, to]) => old.get(from) + " > " + now.get(to),
  );
}

describe("sameTopic", () => {
  it.each([
    ["Thevenin theorum", "Thevenin theorem"],
    ["Diode", "Diodes"],
    ["Modeling of systems", "Modelling of the systems"],
    ["Speed-torque curves", "Speed torque curves."],
    ["pid control", "PID control"],
    ["Recieving signals", "Receiving signals"],
    ["তড়িৎ বর্তনী", "তড়িৎ বর্তনি"],
  ])("takes %s and %s as one", (before, after) => {
    expect(sameTopic(before, after)).toBe(true);
  });

  it.each([
    ["AC motors", "DC motors"],
    ["C programming", "C++ programming"],
    ["RL circuit", "RC circuit"],
    ["EPROM", "EEPROM"],
    ["Newton's 1st law", "Newton's 2nd law"],
    ["Synchronous motor", "Asynchronous motor"],
    ["Analog to digital conversion", "Digital to analog conversion"],
    ["Conduction", "Convection"],
    ["Kinetics of particles", "Kinematics of particles"],
    ["Electric potential", "Electric potential energy"],
    ["Series circuits", "Parallel circuits"],
    ["", "Sensors"],
  ])("keeps %s and %s apart", (before, after) => {
    expect(sameTopic(before, after)).toBe(false);
  });
});

describe("rewordedTopics", () => {
  const syllabus =
    "Circuits: Ohm's law, Thevenin theorum, Norton theorem, RC circuits. Machines: DC motors; Transformers, Stepper motors.";

  it("follows a topic whose spelling was fixed", () => {
    expect(moves(syllabus, syllabus.replace("theorum", "theorem"))).toEqual([
      "Circuits/Thevenin theorum > Circuits/Thevenin theorem",
    ]);
  });

  it("has nothing to do when only spaces or line breaks change", () => {
    expect(moves(syllabus, syllabus)).toEqual([]);
    expect(moves(syllabus, syllabus.replace(". M", ".\nM"))).toEqual([]);
    expect(moves("", syllabus)).toEqual([]);
    expect(moves(syllabus, "")).toEqual([]);
  });

  it("follows a topic next to one that was added or taken out", () => {
    expect(
      moves(
        syllabus,
        syllabus
          .replace(
            "Ohm's law, Thevenin theorum",
            "Units, Ohm's law, Thevenin theorem",
          )
          .replace(" Transformers,", ""),
      ),
    ).toEqual(["Circuits/Thevenin theorum > Circuits/Thevenin theorem"]);
  });

  it("follows every topic of a chapter that was renamed", () => {
    expect(
      moves(syllabus, syllabus.replace("Machines:", "Electrical machines:")),
    ).toEqual([
      "Machines/DC motors > Electrical machines/DC motors",
      "Machines/Transformers > Electrical machines/Transformers",
      "Machines/Stepper motors. > Electrical machines/Stepper motors.",
    ]);
    expect(moves("Sensor: Motion.", "Sensors: Motion.")).toEqual([
      "Sensor/Motion. > Sensors/Motion.",
    ]);
  });

  it("follows the last topic when another one comes after it", () => {
    expect(
      moves("Law: Gauss law, Lenz law.", "Law: Gauss law, Lenz law, Motion."),
    ).toEqual(["Law/Lenz law. > Law/Lenz law"]);
  });

  it("follows one topic that moved to another chapter", () => {
    expect(
      moves(
        "Circuits: Ohm's law, Stepper motors. Machines: DC motors.",
        "Circuits: Ohm's law. Machines: DC motors, Stepper motors.",
      ),
    ).toEqual([
      "Circuits/Ohm's law > Circuits/Ohm's law.",
      "Machines/DC motors. > Machines/DC motors",
      "Circuits/Stepper motors. > Machines/Stepper motors.",
    ]);
  });

  it("does not take a new topic in the same place for the old one", () => {
    for (const [from, to] of [
      ["DC motors", "AC motors"],
      ["Transformers", "Generators"],
      ["Norton theorem", "Superposition theorem"],
      ["RC circuits", "RL circuits"],
    ])
      expect(moves(syllabus, syllabus.replace(from, to))).toEqual([]);
  });

  it("does not guess when a topic became two, or two became one", () => {
    expect(moves("Law: Gauss law.", "Law: Gauss laws, Gauss lawn.")).toEqual(
      [],
    );
    expect(moves("Law: Gauss laws, Gauss lawn.", "Law: Gauss law.")).toEqual(
      [],
    );
  });

  it("does not join two chapters that share only their first topic", () => {
    expect(
      moves(
        "Statics: Introduction, Trusses. Optics: Light.",
        "Fluids: Introduction, Viscosity. Optics: Light.",
      ),
    ).toEqual([]);
  });

  it("follows topics that swap places", () => {
    expect(
      moves(
        "Law: Gauss law, Ampere law, Lenz law. Unit: Volt, Watt.",
        "Law: Lenz law, Ampere law, Gauss law. Unit: Watt, Volt.",
      ),
    ).toEqual([
      "Law/Lenz law. > Law/Lenz law",
      "Law/Gauss law > Law/Gauss law.",
      "Unit/Watt. > Unit/Watt",
      "Unit/Volt > Unit/Volt.",
    ]);
  });

  it("never moves onto a topic that was there, nor twice onto one", () => {
    const before = "Law: Gauss laws, Gauss law, Motion, Motion.";
    const moved = rewordedTopics(before, "Law: Gauss law, Motions, Motion.");
    const known = new Set(
      splitSyllabus(before).flatMap(({ topics }) => topics.map((t) => t.key)),
    );
    expect([...moved.values()].some((key) => known.has(key))).toBe(false);
    expect(new Set(moved.values()).size).toBe(moved.size);
  });

  it("follows a fixed letter in any course of the degree", () => {
    for (const { code, syllabus } of catalog) {
      const chapters = splitSyllabus(syllabus);
      const topics = chapters.flatMap((chapter) => chapter.topics);
      const word = /[a-z]{6,}/.exec(syllabus)?.[0];
      if (!word) continue;
      const at = syllabus.indexOf(word);
      const typo = syllabus.slice(0, at + 2) + syllabus.slice(at + 3);
      const moved = rewordedTopics(typo, syllabus);
      // A typo in the name of a chapter changes the key of each topic in it.
      const old = new Set(
        splitSyllabus(typo).flatMap((c) => c.topics.map((t) => t.key)),
      );
      const changed = topics.filter((topic) => !old.has(topic.key));
      expect([code, [...moved.values()].sort()]).toEqual([
        code,
        changed.map((topic) => topic.key).sort(),
      ]);
    }
  });
});
