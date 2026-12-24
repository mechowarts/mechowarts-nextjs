"use client";
import { useActionState, useState, useEffect } from "react";
import PageHeader from "@/components/shared/page-header";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Choice from "@/components/shared/choice";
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
    <Choice
      label={label + " visibility"}
      name={"audience-" + id}
      value={value}
      options={PROFILE_VISIBILITIES.map(
        (option) => [option, audienceLabels[option]] as const,
      )}
      onChange={(next) => onChange(next as ProfileVisibility)}
      className="w-full"
    />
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
    <form action={submit} className="mx-auto flex max-w-3xl flex-col gap-8">
      <input type="hidden" name="roll" value={roll} />
      <div className="flex items-center gap-4 [&_[data-slot=avatar]]:size-16">
        <TeacherAvatar name={name} photo={photo} />
        <div className="min-w-0 flex-1">
          <PageHeader
            title={name}
            detail={roll + " · " + roll.slice(0, 2) + " Series"}
          />
        </div>
      </div>
      <section className="border-line grid items-center gap-3 border-y py-4 sm:grid-cols-[1fr_14rem]">
        <div>
          <h2 className="text-section">Who can see your profile</h2>
          <p className="text-muted-foreground mt-1 text-base">
            {scope === "private"
              ? "Nobody can find you on the Students page."
              : "They see your name, your roll and the details you share below."}
          </p>
        </div>
        <Audience
          id="profile"
          label="Profile"
          value={scope}
          onChange={setScope}
        />
      </section>
      <section className="divide-line divide-y">
        <div className="pb-2">
          <h2 className="text-section">Personal details</h2>
          <p className="text-muted-foreground mt-1 text-base">
            You can share each detail with fewer people than your profile.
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
        <div className="bg-sheet shadow-overlay sticky bottom-0 flex min-h-16 items-center gap-2 rounded-xl p-3">
          <p
            role="status"
            className="text-muted-foreground min-w-0 flex-1 text-sm"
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
