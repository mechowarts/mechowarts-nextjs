"use client";

import type { Chapter } from "@/lib/schedule/topics";

export default function SyllabusTopicsPicker({
  chapters,
  value,
  onChange,
}: {
  chapters: Chapter[];
  value: string[];
  onChange: (keys: string[]) => void;
}) {
  const all = chapters.flatMap((c) => c.topics);
  if (!all.length) {
    return (
      <p className="text-muted-foreground text-sm">
        No syllabus topics are available for this course.
      </p>
    );
  }
  function toggle(key: string, checked: boolean) {
    const next = checked
      ? [...new Set([...value, key])]
      : value.filter((item) => item !== key);
    onChange(next);
  }
  return (
    <fieldset className="bg-muted/40 max-h-40 w-full overflow-y-auto rounded-lg border p-2">
      <legend className="text-sm font-medium">Syllabus topics</legend>
      {chapters.map((chapter) => (
        <div key={chapter.title} className="space-y-0.5">
          <p className="text-xs font-semibold">{chapter.title}</p>
          {chapter.topics.map((topic) => (
            <label
              key={topic.key}
              className="flex items-center gap-2 px-1 py-1 text-sm"
            >
              <input
                type="checkbox"
                checked={value.includes(topic.key)}
                onChange={(event) => toggle(topic.key, event.target.checked)}
              />
              <span className="min-w-0 flex-1">{topic.text}</span>
            </label>
          ))}
        </div>
      ))}
    </fieldset>
  );
}
