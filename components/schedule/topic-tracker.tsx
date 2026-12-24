"use client";
import { useState } from "react";
import {
  statuses,
  type Chapter,
  type TopicStatus,
} from "@/lib/schedule/topics";
import Choice from "@/components/shared/choice";
import { updateTopicsAction } from "@/lib/schedule/actions";
import ActionError from "./action-error";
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
  teachers: { id: string; teacherName: string }[];
  progress: Progress[];
  editor?: {
    courseId: string;
    semesterId: string;
    seriesCode: string;
    expectedVersion: number;
  };
}) {
  const action = useScheduleAction();
  const [saved, setSaved] = useState(false);
  // A change shows at once. It gives way when the refreshed page brings a new
  // version, which the next save needs anyway.
  const [change, setChange] = useState<{
    version?: number;
    keys: string[];
    values: Change;
  }>();
  const pending = !!change && change.version === editor?.expectedVersion;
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
  const target = keys.length ? keys : all;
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
    setChange({ version: editor.expectedVersion, keys, values });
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
        className="w-40"
        placeholder="Mixed teachers"
        disabled={pending || !teachers.length}
        value={owners.size === 1 ? [...owners][0] : "mixed"}
        options={[
          ["", teachers.length ? "Unassigned" : "No teachers"],
          ...teachers.map((t) => [t.id, t.teacherName] as const),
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
            {keys.length ? keys.length + " selected · Clear" : "Entire course"}
          </button>
          {teacherPicker(target, keys.length ? "selection" : "entire course")}
          <Choice
            label="Set progress"
            placeholder="Set progress"
            className="w-36"
            value="choose"
            disabled={pending}
            options={statuses.map((status) => [status, status])}
            onChange={(status) =>
              save(target, { status: status as TopicStatus })
            }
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
        const name = (k: string) =>
          teachers.find((t) => t.id === byKey.get(k)?.teacherId)?.teacherName;
        return (
          <section key={group[0]}>
            <div className="bg-muted/60 flex items-center gap-2 px-2 py-1.5">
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
              <h3 className="flex-1 text-sm font-semibold">{c.title}</h3>
              {editor
                ? teacherPicker(group, c.title)
                : tracked &&
                  owners.size === 1 && (
                    <span className="text-sm">{name(group[0])}</span>
                  )}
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
                      : owners.size > 1 && (
                          <span className="text-sm font-medium">
                            {name(t.key)}
                          </span>
                        )}
                    {status && (
                      <span className="bg-secondary text-secondary-foreground rounded-md px-2 py-0.5 text-sm font-medium">
                        {status}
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
