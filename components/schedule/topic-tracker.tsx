"use client";
import { useState } from "react";
import {
  statuses,
  type Chapter,
  type TopicStatus,
} from "@/lib/schedule/topics";
import Choice from "@/components/shared/choice";
import { TopicMark } from "@/components/shared/topic-row";
import { updateTopicsAction } from "@/lib/schedule/actions";
import type { TeacherView } from "@/lib/schedule/types";
import ActionError from "./action-error";
import TeacherNames, { teacherOptions } from "./teacher-names";
import { useScheduleAction } from "./use-schedule-action";

type Progress = { topicKey: string; teacherId: string | null; status: string };
type Change = { teacherId?: string | null; status?: TopicStatus };

function applyChange(rows: Progress[], keys: string[], change: Change) {
  const next = new Map(rows.map((p) => [p.topicKey, p]));
  for (const topicKey of keys) {
    const previous = next.get(topicKey);
    next.set(topicKey, {
      topicKey,
      teacherId:
        change.teacherId === undefined
          ? (previous?.teacherId ?? null)
          : change.teacherId,
      status: change.status ?? previous?.status ?? statuses[0],
    });
  }
  return [...next.values()];
}

export default function TopicTracker({
  tracked = true,
  chapters,
  teachers,
  progress,
  editor,
}: {
  tracked?: boolean;
  chapters: Chapter[];
  teachers: Pick<TeacherView, "id" | "teacherName" | "photo">[];
  progress: Progress[];
  editor?: {
    courseId: string;
    semesterId: string;
    seriesCode: string;
  };
}) {
  const action = useScheduleAction();
  const [saved, setSaved] = useState(false);
  // A change shows at once, and gives way when the refreshed page brings the
  // saved progress.
  const [change, setChange] = useState<{
    before: Progress[];
    keys: string[];
    values: Change;
  }>();
  const pending = change?.before === progress;
  const byKey = new Map(
    (pending
      ? applyChange(progress, change.keys, change.values)
      : progress
    ).map((p) => [p.topicKey, p]),
  );
  const [selected, setSelected] = useState<string[]>([]);
  const all = chapters.flatMap((c) => c.topics.map((t) => t.key));
  const keys = selected.filter((key) => all.includes(key));
  const chosen = new Set(keys);
  function toggle(group: string[]) {
    const remove = group.every((k) => chosen.has(k));
    const next = new Set(keys);
    for (const k of group) {
      if (remove) next.delete(k);
      else next.add(k);
    }
    setSelected([...next]);
  }
  async function save(keys: string[], values: Change) {
    if (!editor || pending) return;
    setChange({ before: progress, keys, values });
    const ok = await action.run(() =>
      updateTopicsAction({ ...editor, keys, ...values }),
    );
    if (!ok) setChange(undefined);
    setSaved(ok);
  }
  function teacherPicker(group: string[], label: string) {
    const owners = new Set(group.map((k) => byKey.get(k)?.teacherId ?? ""));
    return (
      <Choice
        label={"Teacher for " + label}
        className="w-44"
        placeholder={group.length ? "Mixed teachers" : "Set teacher"}
        disabled={pending || !teachers.length || !group.length}
        value={owners.size === 1 ? [...owners][0] : "mixed"}
        options={[
          ["", teachers.length ? "Unassigned" : "No teachers"],
          ...teacherOptions(teachers),
        ]}
        onChange={(id) => save(group, { teacherId: id || null })}
      />
    );
  }
  return (
    <div className="text-sm">
      {editor && (
        <div className="bg-popover sticky top-0 z-10 flex flex-wrap items-center gap-2 border-y py-1.5 text-sm">
          <button
            className="font-semibold hover:underline"
            disabled={pending}
            onClick={() => setSelected(keys.length ? [] : all)}
          >
            {keys.length ? keys.length + " selected · Clear" : "Select all"}
          </button>
          {teacherPicker(keys, "selection")}
          <Choice
            label="Set progress"
            placeholder="Set progress"
            className="w-36"
            value="choose"
            disabled={pending || !keys.length}
            options={statuses.map((status) => [status, status])}
            onChange={(status) => save(keys, { status: status as TopicStatus })}
          />
          {(pending || saved) && (
            <span role="status">{pending ? "Saving…" : "Saved"}</span>
          )}
          <ActionError error={action.error} />
        </div>
      )}
      {chapters.map((c) => {
        const group = c.topics.map((t) => t.key);
        const owners = new Set(group.map((k) => byKey.get(k)?.teacherId));
        const owner = (k: string) => (
          <TeacherNames
            teachers={teachers.filter((t) => t.id === byKey.get(k)?.teacherId)}
            empty=""
            className="text-sm"
          />
        );
        return (
          <section key={group[0]}>
            <div className="border-line flex flex-wrap items-center gap-2 border-b px-2 py-1.5">
              {editor && (
                <input
                  type="checkbox"
                  aria-label={"Select chapter " + c.title}
                  className="accent-primary size-4 shrink-0"
                  checked={group.every((k) => chosen.has(k))}
                  ref={(node) => {
                    if (node)
                      node.indeterminate =
                        group.some((k) => chosen.has(k)) &&
                        !group.every((k) => chosen.has(k));
                  }}
                  onChange={() => toggle(group)}
                />
              )}
              <h3 className="min-w-0 flex-[1_1_12rem] text-sm font-semibold">
                {c.title}
              </h3>
              {editor
                ? teacherPicker(group, c.title)
                : tracked && owners.size === 1 && owner(group[0])}
            </div>
            <ul className="divide-y">
              {c.topics.map((t) => {
                const status = tracked
                  ? (byKey.get(t.key)?.status ?? "Planned")
                  : undefined;
                return (
                  <li
                    key={t.key}
                    className={
                      "flex flex-wrap items-center gap-2 px-2 py-1.5 " +
                      (chosen.has(t.key) ? "bg-secondary" : "hover:bg-muted/50")
                    }
                  >
                    <label className="flex min-w-0 flex-[1_1_12rem] items-center gap-2 text-sm font-normal has-[input]:cursor-pointer">
                      {editor && (
                        <input
                          type="checkbox"
                          aria-label={t.text}
                          className="accent-primary size-4 shrink-0"
                          checked={chosen.has(t.key)}
                          onChange={() => toggle([t.key])}
                        />
                      )}
                      <span className="min-w-0 flex-1">{t.text}</span>
                    </label>
                    {editor
                      ? teacherPicker([t.key], t.text)
                      : owners.size > 1 && owner(t.key)}
                    {status && (
                      <span className="flex w-32 items-center gap-2">
                        <TopicMark done={status === "Taught"} />
                        <span
                          className={
                            status === "Taught" ? "" : "text-muted-foreground"
                          }
                        >
                          {status}
                        </span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
