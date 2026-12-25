"use client";
import { startTransition, useActionState, useEffect, useState } from "react";
import { Globe, Lock, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileIcons } from "@/components/shared/profile-icons";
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

const audienceIcons = {
  private: Lock,
  series: Users,
  series_and_juniors: UsersRound,
  public: Globe,
};
export default function StudentProfileForm({
  roll,
  initial,
  audience,
}: {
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
      className="flex flex-col gap-8"
      // A form `action` resets the form when it ends, which puts the radio
      // buttons back to the choice the page loaded with.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => submit(form));
      }}
    >
      <input type="hidden" name="roll" value={roll} />
      <fieldset data-guide="audience">
        <legend className="text-section">Who can see your profile</legend>
        <p className="text-muted-foreground mt-1 mb-4 text-base">
          {scope === "private"
            ? "Nobody can find you on the Students page."
            : "They see your name, your roll and the details you share below."}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PROFILE_VISIBILITIES.map((option) => {
            const Icon = audienceIcons[option];
            return (
              <label
                key={option}
                className="border-line has-checked:border-action has-checked:bg-selected has-checked:text-action has-focus-visible:outline-ring flex min-h-20 cursor-pointer flex-col justify-between gap-2 rounded-lg border p-3 text-sm font-medium has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              >
                <input
                  type="radio"
                  name="audience-profile"
                  value={option}
                  checked={scope === option}
                  onChange={() => setScope(option)}
                  className="sr-only"
                />
                <Icon aria-hidden className="size-5" />
                {audienceLabels[option]}
              </label>
            );
          })}
        </div>
      </fieldset>
      <section>
        <h2 className="text-section">Personal details</h2>
        <p className="text-muted-foreground mt-1 text-base">
          You can share each detail with fewer people than your profile.
        </p>
        <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {PROFILE_FIELDS.map(({ key, label, placeholder }) => {
            const Icon = profileIcons[key];
            return (
              <div key={key} className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor={key} className="text-base">
                    <Icon
                      aria-hidden
                      className="text-muted-foreground size-5"
                    />
                    {label}
                  </Label>
                  <Choice
                    label={label + " visibility"}
                    name={"audience-" + key}
                    value={details[key].visibility}
                    options={PROFILE_VISIBILITIES.map(
                      (option) => [option, audienceLabels[option]] as const,
                    )}
                    onChange={(visibility) =>
                      setDetails({
                        ...details,
                        [key]: {
                          ...details[key],
                          visibility: visibility as ProfileVisibility,
                        },
                      })
                    }
                    className="text-muted-foreground hover:text-ink border-0 px-0"
                  />
                </div>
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
            );
          })}
        </div>
      </section>
      {(dirty || pending || message) && (
        <div className="bg-sheet border-line shadow-overlay sticky bottom-0 flex min-h-16 items-center gap-2 rounded-xl border p-3">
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
