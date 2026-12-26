import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MOST_CREDITS } from "@/lib/schedule/semester-rules";
import type { CourseView } from "@/lib/schedule/types";

/** What the two kinds of courses are called, everywhere. */
export const typeNames = { theory: "Theory", lab: "Sessional" } as const;

export function readCourseFields(form: FormData) {
  return {
    title: String(form.get("title")),
    credits: String(form.get("credits")),
    contact: String(form.get("contact")),
    syllabus: String(form.get("syllabus")),
  };
}

export function CourseFields({
  course,
  required = false,
}: {
  course: Pick<
    CourseView,
    "title" | "contact" | "credits" | "syllabus" | "code"
  >;
  required?: boolean;
}) {
  const id = course.code.replaceAll(" ", "-");
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor={id + "-title"}>Course title</Label>
        <Input
          id={id + "-title"}
          name="title"
          required
          maxLength={160}
          defaultValue={course.title}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id + "-credits"}>Credits</Label>
        <Input
          id={id + "-credits"}
          name="credits"
          required={required}
          type="number"
          min="0.01"
          step="0.01"
          max={MOST_CREDITS}
          defaultValue={course.credits ?? ""}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id + "-contact"}>Contact time</Label>
        <Input
          id={id + "-contact"}
          name="contact"
          required={required}
          maxLength={80}
          defaultValue={course.contact ?? ""}
          placeholder="3 h/week"
        />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor={id + "-syllabus"}>Syllabus</Label>
        <Textarea
          id={id + "-syllabus"}
          name="syllabus"
          required={required}
          maxLength={30000}
          className="max-h-96 min-h-40 leading-relaxed"
          defaultValue={course.syllabus ?? ""}
          aria-describedby={id + "-syllabus-help"}
        />
        <p
          id={id + "-syllabus-help"}
          className="text-muted-foreground max-w-prose text-sm"
        >
          Put a colon after a chapter heading. A topic keeps its progress,
          slides and questions when you fix a letter in it. When you write it
          anew, it starts without them.
        </p>
      </div>
    </div>
  );
}
