// Run after migrations. Preview rolls back unless --apply is supplied.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Client, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { config } from "dotenv";

config({ path: ".env.local" });
neonConfig.webSocketConstructor = ws;
const client = new Client({ connectionString: process.env.DATABASE_URL });
const read = (name) =>
  JSON.parse(
    readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"),
  );
const catalog = read("curriculum");
const { teachers, meetings, tests } = read("series-24");
const query = async (sql, values = []) =>
  (await client.query(sql, values)).rows;

async function importDraft() {
  await query("select pg_advisory_xact_lock(hashtext('schedule-series:24'))");
  await query("insert into series(code) values ('24') on conflict do nothing");
  await query(`insert into semesters(series_code,level,academic_session,first_teaching_date,target_teaching_weeks)
      values ('24','2-2','2024-2025','2026-11-16',13) on conflict do nothing`);
  const [semester] =
    await query(`select id,state,first_teaching_date::text as start, routine_published_at,tests_published_at
    from semesters where series_code='24' and level='2-2' and academic_session='2024-2025' for update`);
  const id = semester.id;
  const old = await query(
    "select * from courses where semester_id=$1 order by code for update",
    [id],
  );
  if (old.length && !old.some((c) => c.code === "TH2")) {
    console.log("Existing non-placeholder semester left unchanged.");
    return;
  }
  assert.equal(semester.state, "draft");
  assert.equal(semester.start, "2026-11-16");
  assert(!semester.routine_published_at && !semester.tests_published_at);
  if (old.length) {
    assert.deepEqual(
      old.map((c) => c.code),
      ["MTE 2205", "TH2", "TH3", "TH4", "TH5"],
    );
    assert(
      old.every(
        (c) =>
          c.type === "theory" &&
          !c.syllabus &&
          !c.credits &&
          !c.contact &&
          (c.code === "MTE 2205"
            ? c.title === "Sensors and Instrumentations"
            : c.title === "Theory Course " + c.code.slice(2)),
      ),
    );
    const ids = old.map((c) => c.id);
    for (const table of ["weekly_meetings", "final_exams"]) {
      assert.equal(
        (
          await query(
            `select 1 from ${table} where course_id=any($1::uuid[])`,
            [ids],
          )
        ).length,
        0,
      );
    }
    assert.equal(
      (await query("select 1 from calendar_changes where semester_id=$1", [id]))
        .length,
      0,
    );
    const slots = await query(
      `select k.*,r.class_test_id as result from class_tests k left join private_results r on r.class_test_id=k.id where k.course_id=any($1::uuid[])`,
      [ids],
    );
    assert.equal(slots.length, 20);
    assert(
      slots.every(
        (k) =>
          !k.result &&
          k.version === 1 &&
          k.state === "planned" &&
          !k.planned_week &&
          !k.planned_day &&
          !k.topics &&
          !k.room &&
          !k.confirmed_date &&
          !k.period_start &&
          !k.custom_start_time &&
          k.slot_number <= 2,
      ),
    );
    const assigned = await query(
      "select * from teacher_assignments where course_id=any($1::uuid[])",
      [ids],
    );
    assert(
      assigned.every(
        (t) =>
          ["Teacher 1", "Teacher 2"].includes(t.teacher_name) ||
          (t.course_id === old[0].id &&
            ["MMA", "FRB"].includes(t.teacher_name)),
      ),
    );
    for (const [i, code] of [
      "MTE 2205",
      "ME 2255",
      "EEE 2297",
      "EEE 2287",
      "Math 2227",
    ].entries()) {
      await query("update courses set code=$1 where id=$2", [code, old[i].id]);
    }
  }
  const rows = await query(
    `insert into courses(semester_id,code,title,type,credits,contact,syllabus)
    select $1,code,title,type,credits,contact,syllabus from curriculum where level='2-2'
    on conflict (semester_id,code) do update set credits=excluded.credits,contact=excluded.contact,
    syllabus=excluded.syllabus,title=excluded.title,updated_at=now(),version=courses.version+1 returning id,code,type`,
    [id],
  );
  assert.equal(rows.length, 9);
  const courses = Object.fromEntries(rows.map((c) => [c.code, c]));
  const pairs = new Map();
  for (const [, , code, a, b] of meetings) {
    for (const name of [a, b].filter(Boolean)) {
      assert(Object.hasOwn(teachers, name));
      pairs.set(code + name, {
        course_id: courses[code].id,
        teacher_name: name,
      });
    }
  }
  const assigned = await query(
    `insert into teacher_assignments(course_id,teacher_name)
    select * from jsonb_to_recordset($1) as t(course_id uuid,teacher_name text)
    on conflict(course_id,teacher_name) do update set teacher_name=excluded.teacher_name returning *`,
    [JSON.stringify([...pairs.values()])],
  );
  const teacher = (code, name) =>
    assigned.find(
      (t) => t.course_id === courses[code].id && t.teacher_name === name,
    ).id;
  const weekly = meetings.map(([day, start, code, a, b, week, lab]) => ({
    course_id: courses[code].id,
    teacher_assignment_id: teacher(code, a),
    second_teacher_assignment_id: b ? teacher(code, b) : null,
    switch_week: week ?? null,
    lab_group: lab ? "pending" : null,
    day,
    first_period: start,
    period_count: lab ? 3 : 1,
    room: lab ?? "R-404",
  }));
  await query(
    `insert into weekly_meetings(course_id,teacher_assignment_id,second_teacher_assignment_id,switch_week,lab_group,day,first_period,period_count,room)
    select * from jsonb_to_recordset($1) as w(course_id uuid,teacher_assignment_id uuid,second_teacher_assignment_id uuid,switch_week int,lab_group lab_group,day schedule_day,first_period int,period_count int,room text)`,
    [JSON.stringify(weekly)],
  );
  const count = new Map();
  const planned = tests.map(([week, day, code, name]) => {
    const assignment = teacher(code, name);
    count.set(assignment, (count.get(assignment) ?? 0) + 1);
    return {
      course_id: courses[code].id,
      teacher_assignment_id: assignment,
      planned_week: week,
      planned_day: day,
      slot_number: count.get(assignment),
    };
  });
  assert.equal(count.size, 10);
  assert([...count.values()].every((n) => n === 2));
  const testColumns =
    "course_id uuid,teacher_assignment_id uuid,planned_week int,planned_day schedule_day,slot_number int";
  if (old.length) {
    // Reuse all blank slots, retaining the existing FRB assignment and both of its test IDs.
    const updated = await query(
      `with previous as (
      select k.id, k.course_id,k.slot_number,row_number() over (partition by k.course_id,k.slot_number order by a.teacher_name) as pos
      from class_tests k join teacher_assignments a on a.id=k.teacher_assignment_id where k.course_id=any($2::uuid[])
    ), incoming as (
      select p.*,row_number() over (partition by p.course_id,p.slot_number order by a.teacher_name) as pos
      from jsonb_to_recordset($1) as p(${testColumns}) join teacher_assignments a on a.id=p.teacher_assignment_id
    ) update class_tests k set teacher_assignment_id=i.teacher_assignment_id,planned_week=i.planned_week,planned_day=i.planned_day,updated_at=now(),version=k.version+1
      from previous p join incoming i using(course_id,slot_number,pos) where k.id=p.id returning k.id`,
      [JSON.stringify(planned), old.map((c) => c.id)],
    );
    assert.equal(updated.length, 20);
    await query(
      `delete from teacher_assignments where course_id=any($1::uuid[]) and teacher_name in ('Teacher 1','Teacher 2')`,
      [old.map((c) => c.id)],
    );
    await query(
      `delete from teachers t where name in ('Teacher 1','Teacher 2') and full_name is null and not exists(select 1 from teacher_assignments a where a.teacher_name=t.name)`,
    );
  } else {
    await query(
      `insert into class_tests(course_id,teacher_assignment_id,planned_week,planned_day,slot_number)
      select * from jsonb_to_recordset($1) as p(${testColumns})`,
      [JSON.stringify(planned)],
    );
  }
  await query(
    "update semesters set version=version+1,updated_at=now() where id=$1",
    [id],
  );
  console.log(
    "24 Series draft",
    rows.length,
    "courses,",
    weekly.length,
    "meetings,",
    planned.length,
    "planned tests",
  );
}
await client.connect();
try {
  await query("begin");
  await query(
    `insert into curriculum(code,level,title,type,elective,credits,contact,syllabus)
 select code,level,title,type,elective,credits,contact,syllabus from jsonb_populate_recordset(null::curriculum,$1)
 on conflict do nothing`,
    [JSON.stringify(catalog)],
  );
  await query(
    `insert into teachers(name,full_name) select key,value from jsonb_each_text($1)
 on conflict (name) do update set full_name=excluded.full_name where teachers.full_name is null`,
    [JSON.stringify(teachers)],
  );
  await importDraft();
  const apply = process.argv.includes("--apply");
  await query(apply ? "commit" : "rollback");
  console.log(apply ? "Committed" : "Preview rolled back");
} catch (error) {
  await query("rollback");
  throw error;
} finally {
  await client.end();
}
