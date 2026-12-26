import type { CourseView, TeacherView } from "@/lib/schedule/types";
import { Checkbox } from "@/components/ui/checkbox";
import SyllabusTopicsPicker from "./syllabus-topics-picker";

export type TestSelection = { slideIds: string[]; topicKeys: string[] };

/** Slides belong to a teacher. A topic can be tested whoever teaches it. */
export function teacherSelection(
  teacher: TeacherView | undefined,
  selection: Partial<TestSelection>,
): TestSelection {
  const slides = new Set(teacher?.slides?.map((s) => s.id));
  return {
    topicKeys: selection.topicKeys ?? [],
    slideIds: selection.slideIds?.filter((id) => slides.has(id)) ?? [],
  };
}

export default function TestSyllabus({
  course,
  teacher,
  value,
  onChange,
}: {
  course?: CourseView;
  teacher?: TeacherView;
  value: TestSelection;
  onChange: (selection: TestSelection) => void;
}) {
  const own = new Set(teacher?.topicKeys);
  const chapters = course?.chapters ?? [];
  const inCourse = new Set(
    chapters.flatMap(({ topics }) => topics.map(({ key }) => key)),
  );
  const part = (mine: boolean) =>
    chapters
      .map((chapter) => ({
        ...chapter,
        topics: chapter.topics.filter(({ key }) => own.has(key) === mine),
      }))
      .filter((chapter) => chapter.topics.length);
  const [taught, others] = [part(true), part(false)];
  const slides = teacher?.slides ?? [];
  const { slideIds, topicKeys } = teacherSelection(teacher, value);
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:col-span-2">
      {slides.length > 0 && (
        <fieldset className="flex min-w-0 flex-col gap-1">
          <legend className="mb-1 text-sm font-medium">Lecture slides</legend>
          <div className="border-line divide-line max-h-40 divide-y overflow-y-auto border-y">
            {slides.map((slide) => (
              <label
                key={slide.id}
                className="hover:bg-muted/50 flex cursor-pointer items-center gap-2 px-3 py-2 text-sm"
              >
                <Checkbox
                  checked={slideIds.includes(slide.id)}
                  onCheckedChange={(checked) => {
                    const ids = checked
                      ? [...slideIds, slide.id]
                      : slideIds.filter((id) => id !== slide.id);
                    const keys = new Set(topicKeys);
                    const shared = new Set(
                      slides
                        .filter(
                          (s) => s.id !== slide.id && slideIds.includes(s.id),
                        )
                        .flatMap((s) => s.topicKeys),
                    );
                    for (const key of slide.topicKeys) {
                      if (!inCourse.has(key) || shared.has(key)) continue;
                      if (checked) keys.add(key);
                      else keys.delete(key);
                    }
                    onChange({ slideIds: ids, topicKeys: [...keys] });
                  }}
                />
                {slide.title}
              </label>
            ))}
          </div>
          <p className="text-muted-foreground text-sm">
            Selecting slides adds linked topics. Uncheck any topics outside the
            test.
          </p>
        </fieldset>
      )}
      <SyllabusTopicsPicker
        chapters={taught.length ? taught : others}
        others={taught.length ? others : []}
        value={topicKeys}
        onChange={(keys) => onChange({ slideIds, topicKeys: keys })}
      />
    </div>
  );
}
