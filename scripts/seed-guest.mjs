// Fills the guest copy's own database with the real curriculum and made-up
// people. Run it again to start over. It refuses any database holding an account
// it did not make, so it can never touch the live one.
//   GUEST_DATABASE_URL=... node scripts/seed-guest.mjs
import { existsSync, readFileSync } from "node:fs";
import { Client, neonConfig } from "@neondatabase/serverless";
import { parse } from "dotenv";
import ws from "ws";
import { splitSyllabus } from "../lib/schedule/syllabus.ts";

neonConfig.webSocketConstructor = ws;
const url = process.env.GUEST_DATABASE_URL;
if (!url) throw new Error("Set GUEST_DATABASE_URL first.");
const place = (value) => {
  const { hostname, pathname } = new URL(value);
  return hostname.replace("-pooler", "") + pathname;
};
const local = new URL("../.env.local", import.meta.url);
if (existsSync(local)) {
  const live = parse(readFileSync(local));
  // In the guest copy this file names the guest database itself.
  for (const key of live.GUEST_DEMO === "on"
    ? []
    : ["DATABASE_URL", "DATABASE_MIGRATION_URL"])
    if (live[key] && place(live[key]) === place(url))
      throw new Error("That is the live database. Stopping.");
}

const read = (name) =>
  JSON.parse(
    readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"),
  );
const { meetings, tests } = read("series-24");
const curriculum = read("curriculum");
const DAY = 864e5;
const plus = (day, n) =>
  new Date(Date.parse(day + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
const dhaka = (day, time) => new Date(`${day}T${time}:00+06:00`);
const today = new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Each made-up teacher stands in for one entry of the routine.
const teacher = {
  IAY: "Nabila Kabir",
  "MZH (Math)": "Tanvir Siddique",
  MRI: "Rezwan Chowdhury",
  DKS: "Anika Rahman",
  SHA: "Imran Kibria",
  MZH: "Fahim Morshed",
  FRB: "Samira Haque",
  MMA: "Arafat Zaman",
  MHA: "Kamal Reza",
  ZT: "Nusrat Mitu",
  MFA: "Shafiqul Bari",
  SI: "Lamia Tasfia",
  AMP: "Rakib Sarwar",
  RK: "Mahin Faruque",
};
// No real roll in a series reaches 900. Guests get 100 to 899.
const people = [
  "Arif Hasan",
  "Niloy Ahmed",
  "Samir Khan",
  "Tasnia Noor",
  "Rafi Karim",
  "Maliha Islam",
  "Farhan Labib",
  "Oishi Roy",
  "Zarin Tasnim",
  "Tahmid Reza",
  "Nafisa Anjum",
  "Sabbir Hossain",
  "Ishrat Mim",
].map((name, i) => ({ name, roll: "2408" + (901 + i) }));
const me = people[0].roll;

const client = new Client(url);
await client.connect();
const q = async (text, values = []) => (await client.query(text, values)).rows;
const insert = async (table, rows, extra = "") => {
  const keys = Object.keys(rows[0]);
  const values = rows.map(
    (_, r) => "(" + keys.map((_, k) => "$" + (r * keys.length + k + 1)) + ")",
  );
  return q(
    `insert into ${table}(${keys}) values ${values} ${extra}`,
    rows.flatMap((row) => keys.map((key) => row[key])),
  );
};

try {
  await q("begin");
  const strangers = await q(
    "select 1 from roll_accounts where coalesce(approved_by,'') not in ('guest','sample') limit 1",
  );
  if (strangers.length)
    throw new Error("This database has accounts the seed did not make.");
  const tables = await q(
    "select table_name t from information_schema.tables where table_schema='public' and table_type='BASE TABLE'",
  );
  await q("truncate " + tables.map(({ t }) => `public."${t}"`));

  await q("insert into series(code) values ('24')");
  await q(
    `insert into curriculum(code,level,title,type,elective,credits,contact,syllabus)
     select code,level,title,type,elective,credits,contact,syllabus
     from jsonb_populate_recordset(null::curriculum,$1)`,
    [JSON.stringify(curriculum)],
  );
  await insert(
    "teachers",
    Object.values(teacher).map((name) => ({ name, full_name: name })),
  );

  // The semester began six weeks ago, on a Monday, whenever this runs.
  const saturday = plus(
    today,
    -((new Date(today + "T00:00:00Z").getUTCDay() + 1) % 7),
  );
  const firstWeek = plus(saturday, -35);
  const [semester] = await q(
    `insert into semesters(series_code,level,academic_session,first_teaching_date,target_teaching_weeks,state,routine_published_at,tests_published_at)
     values ('24','2-2','2024-2025',$1,13,'active',$2,$2) returning id`,
    [plus(firstWeek, 2), dhaka(firstWeek, "10:00")],
  );
  const courses = await q(
    `insert into courses(semester_id,code,title,type,credits,contact,syllabus)
     select $1,code,title,type,credits,contact,syllabus from curriculum
     where level='2-2' returning id,code,type,syllabus`,
    [semester.id],
  );
  const course = Object.fromEntries(courses.map((c) => [c.code, c]));

  const pairs = new Map();
  for (const [, , code, a, b] of meetings)
    for (const t of [a, b].filter(Boolean))
      pairs.set(code + t, {
        course_id: course[code].id,
        teacher_name: teacher[t],
      });
  const assigned = await insert(
    "teacher_assignments",
    [...pairs.values()],
    "returning id,course_id,teacher_name",
  );
  const assignment = (code, t) =>
    assigned.find(
      (a) => a.course_id === course[code].id && a.teacher_name === teacher[t],
    ).id;
  await insert(
    "weekly_meetings",
    meetings.map(([day, first, code, a, b, week, lab]) => ({
      course_id: course[code].id,
      teacher_assignment_id: assignment(code, a),
      second_teacher_assignment_id: b ? assignment(code, b) : null,
      switch_week: week ?? null,
      lab_group: lab ? "second" : null,
      day,
      first_period: first,
      period_count: lab ? 3 : 1,
      room: lab ?? "R-404",
    })),
  );

  const topics = Object.fromEntries(
    courses.map((c) => [
      c.code,
      splitSyllabus(c.syllabus).flatMap((chapter) => chapter.topics),
    ]),
  );
  const offset = { Sat: 0, Sun: 1, Mon: 2, Tue: 3, Wed: 4 };
  const slots = new Map();
  const testRows = tests.map(([week, day, code, t]) => {
    const id = assignment(code, t);
    const slot = (slots.get(id) ?? 0) + 1;
    slots.set(id, slot);
    const date = plus(firstWeek, (week - 1) * 7 + offset[day]);
    const period =
      meetings.find((m) => m[0] === day && m[2] === code)?.[1] ?? 1;
    // Everything up to two weeks ahead has a date. Later tests are only planned.
    const confirmed = date <= plus(today, 14);
    const from = Math.floor(((slot - 1) * topics[code].length) / 4);
    return {
      course_id: course[code].id,
      teacher_assignment_id: id,
      slot_number: slot,
      published: true,
      planned_week: week,
      planned_day: day,
      confirmed_date: confirmed ? date : null,
      period_start: confirmed ? period : null,
      period_count: confirmed ? 1 : null,
      room: confirmed ? "R-404" : null,
      state: confirmed ? "confirmed" : "planned",
      topic_keys: JSON.stringify(
        topics[code].slice(from, from + 5).map((topic) => topic.key),
      ),
    };
  });
  const testIds = await insert(
    "class_tests",
    testRows,
    "returning id,confirmed_date::text as date",
  );
  const done = testIds.filter((t) => t.date && t.date < plus(today, -2));
  if (done.length)
    await insert(
      "private_results",
      done.map((t) => ({
        clerk_user_id: "student:" + me,
        class_test_id: t.id,
        state: "score",
        score: (13 + rand() * 6).toFixed(1),
      })),
    );

  const share = {
    "MTE 2205": 0.42,
    "ME 2255": 0.6,
    "EEE 2287": 0.5,
    "Math 2227": 0.55,
    "EEE 2297": 0.4,
  };
  const part = (code, size) =>
    topics[code].slice(0, Math.round(topics[code].length * size));
  const learned = Object.entries(share).flatMap(([code, size]) =>
    part(code, size).map(({ key }) => [course[code].id, key]),
  );
  await insert(
    "private_topic_progress",
    learned.map(([course_id, topic_key]) => ({
      user_id: "student:" + me,
      course_id,
      topic_key,
      status: "Learned",
    })),
  );
  await insert(
    "topic_xp",
    learned.map(([course_id, topic_key], i) => ({
      roll: me,
      course_id,
      topic_key,
      earned_on: plus(today, -1 - (i % 30)),
    })),
  );
  await insert(
    "topic_progress",
    Object.keys(share).flatMap((code) =>
      part(code, 0.6).map(({ key }) => ({
        course_id: course[code].id,
        topic_key: key,
        status: "Taught",
      })),
    ),
  );

  await insert(
    "roll_accounts",
    people.map((p) => ({
      roll: p.roll,
      series_code: "24",
      full_name: p.name,
      // Not a hash, so no password can ever match it.
      password_hash: "sample",
      approved_by: "sample",
    })),
  );

  const theories = courses.filter((c) => c.type === "theory");
  const sessions = [];
  for (let day = 34; day >= 1; day--) {
    if (day > 4 && rand() < 0.28) continue;
    for (let n = 0; n < 1 + Math.floor(rand() * 3); n++)
      sessions.push({
        roll: me,
        course_id: theories[Math.floor(rand() * theories.length)].id,
        minutes: rand() < 0.4 ? 50 : 25,
        ends_at: dhaka(
          plus(today, -day),
          `${19 + n}:${10 + Math.floor(rand() * 40)}`,
        ),
      });
  }
  // Every total differs, so the ranking has no ties.
  people.slice(1).forEach((p, i) => {
    for (let n = 0; n < 14 - i; n++)
      sessions.push({
        roll: p.roll,
        course_id: theories[n % theories.length].id,
        minutes: n % 3 ? 25 : 50,
        ends_at: dhaka(plus(today, -1 - (n % 7)), `${15 + (n % 6)}:${10 + n}`),
      });
  });
  await insert("focus_sessions", sessions);
  await q("commit");
  console.log("Seeded", {
    courses: courses.length,
    tests: testRows.length,
    learned: learned.length,
    sessions: sessions.length,
    people: people.length,
  });
} catch (error) {
  await q("rollback").catch(() => {});
  throw error;
} finally {
  await client.end();
}
