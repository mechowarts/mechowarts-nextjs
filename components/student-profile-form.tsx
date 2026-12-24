"use client";
import { useActionState, useState, useEffect } from "react";
import { LockKeyhole, Users } from "lucide-react";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { saveStudentProfile } from "@/lib/student-profile-actions";
import {
  PROFILE_FIELDS,
  PROFILE_SAVED,
  PROFILE_VISIBILITIES,
  audienceLabels,
  type ProfileDetails,
  type ProfileVisibility,
} from "@/lib/student-profile";

function Audience({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: ProfileVisibility;
  onChange: (value: ProfileVisibility) => void;
}) {
  return (
    <div>
      <input type="hidden" name={"audience-" + id} value={value} />
      <Select
        value={value}
        onValueChange={(next) => onChange(next as ProfileVisibility)}
      >
        <SelectTrigger aria-label={label + " visibility"} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PROFILE_VISIBILITIES.map((option) => (
            <SelectItem key={option} value={option}>
              {audienceLabels[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export default function StudentProfileForm({
  name,
  photo,
  roll,
  initial,
  audience,
}: {
  name: string;
  photo?: string;
  roll: string;
  initial: ProfileDetails;
  audience: ProfileVisibility;
}) {
  const [scope, setScope] = useState(audience);
  const [details, setDetails] = useState(initial);
  const [saved, setSaved] = useState({ scope, details });
  const [message, submit, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const result = await saveStudentProfile(previous, form);
      if (result === PROFILE_SAVED) setSaved({ scope, details });
      return result;
    },
    "",
  );
  const dirty =
    scope !== saved.scope ||
    PROFILE_FIELDS.some(
      ({ key }) =>
        details[key].visibility !== saved.details[key].visibility ||
        (details[key].value ?? "") !== (saved.details[key].value ?? ""),
    );
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <form
      action={submit}
      className="mx-auto flex max-w-3xl flex-col gap-4 text-sm"
    >
      <input type="hidden" name="roll" value={roll} />
      <section className="panel">
        <div className="flex items-center gap-3">
          <span className="[&_[data-slot=avatar]]:size-12">
            <TeacherAvatar name={name} photo={photo} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{name}</h2>
            <p className="text-muted-foreground text-xs">
              {roll} · {roll.slice(0, 2)} Series
            </p>
          </div>
        </div>
        <div className="mt-5 grid items-center gap-3 border-t pt-4 sm:grid-cols-[1fr_14rem]">
          <div>
            <h3 className="flex items-center gap-2 font-semibold">
              {scope === "private" ? (
                <LockKeyhole className="size-4" />
              ) : (
                <Users className="size-4" />
              )}
              Profile visibility
            </h3>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              {scope === "private"
                ? "Your profile is hidden from MTE Family."
                : "Only this audience can see your name, roll and shared details in MTE Family."}
            </p>
          </div>
          <Audience
            id="profile"
            label="Profile"
            value={scope}
            onChange={setScope}
          />
        </div>
      </section>
      <section className="bg-card divide-y rounded-xl border px-5">
        <div className="py-4">
          <h2 className="font-semibold">Personal details</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Each detail can have a smaller audience. Your profile visibility
            always sets the limit.
          </p>
        </div>
        {PROFILE_FIELDS.map(({ key, label, placeholder }) => (
          <div
            key={key}
            className="grid items-end gap-2 py-4 sm:grid-cols-[1fr_14rem] sm:gap-4"
          >
            <div className="grid gap-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                name={key}
                maxLength={160}
                placeholder={placeholder}
                inputMode={
                  key === "whatsapp"
                    ? "tel"
                    : key === "facebook"
                      ? "url"
                      : "text"
                }
                autoComplete={key === "whatsapp" ? "tel" : "off"}
                value={details[key].value ?? ""}
                onChange={(e) =>
                  setDetails({
                    ...details,
                    [key]: { ...details[key], value: e.target.value },
                  })
                }
              />
            </div>
            <Audience
              id={key}
              label={label}
              value={details[key].visibility}
              onChange={(visibility) =>
                setDetails({
                  ...details,
                  [key]: { ...details[key], visibility },
                })
              }
            />
          </div>
        ))}
      </section>
      {(dirty || pending || message) && (
        <div className="safe-bottom bg-card shadow-overlay sticky bottom-0 flex min-h-16 items-center gap-2 rounded-xl border p-3">
          <p
            role="status"
            className="text-muted-foreground min-w-0 flex-1 text-xs"
          >
            {pending
              ? ""
              : dirty && (!message || message === PROFILE_SAVED)
                ? "Unsaved changes"
                : message}
          </p>
          {dirty && !pending && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setScope(saved.scope);
                setDetails(saved.details);
              }}
            >
              Discard
            </Button>
          )}
          {(dirty || pending) && (
            <Button disabled={pending}>
              {pending ? "Saving…" : "Save profile"}
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
