"use client";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useState,
} from "react";
import { Globe, Lock, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileIcons } from "@/components/shared/profile-icons";
import Choice from "@/components/shared/choice";
import SignInAgain from "@/components/shared/sign-in-again";
import {
  keepProfileDraft,
  readProfileDraft,
  type ProfileDraft,
} from "@/lib/profile-draft";
import { saveStudentProfile } from "@/lib/student-profile-actions";
import {
  BLOOD_GROUPS,
  PROFILE_FIELDS,
  PROFILE_SAVED,
  PROFILE_VISIBILITIES,
  audienceLabels,
  detailIssue,
  type ProfileDetails,
  type ProfileFieldKey,
  type ProfileVisibility,
} from "@/lib/student-profile";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

const audienceIcons = {
  private: Lock,
  series: Users,
  series_and_juniors: UsersRound,
  public: Globe,
};
/** An older answer that is not on the list stays there to choose. */
const bloodOptions = (saved: string | null) => [
  ["", "Not set"] as const,
  ...(saved && !BLOOD_GROUPS.includes(saved) ? [saved] : [])
    .concat(BLOOD_GROUPS)
    .map((group) => [group, group] as const),
];

type Props = {
  roll: string;
  initial: ProfileDetails;
  audience: ProfileVisibility;
};

/** Starts again once the browser can say what was left unsaved. */
export default function StudentProfileForm(props: Props) {
  return useHydrated() ? (
    <ProfileForm
      key="ready"
      {...props}
      draft={readProfileDraft(props.roll)}
      ready
    />
  ) : (
    <ProfileForm key="loading" {...props} />
  );
}

function ProfileForm({
  roll,
  initial,
  audience,
  draft,
  ready = false,
}: Props & { draft?: ProfileDraft; ready?: boolean }) {
  const field = useId();
  const [saved, setSaved] = useState({ scope: audience, details: initial });
  const [scope, setScope] = useState(draft?.scope ?? audience);
  const [details, setDetails] = useState({ ...initial, ...draft?.details });
  // Complaints wait until someone tries to save.
  const [checked, setChecked] = useState(false);
  const [message, submit, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const result = await saveStudentProfile(previous, form);
      if (result === PROFILE_SAVED) setSaved({ scope, details });
      return result;
    },
    "",
  );
  const typed = (key: ProfileFieldKey) => details[key].value ?? "";
  const retyped = (key: ProfileFieldKey) =>
    typed(key).trim() !== (saved.details[key].value ?? "");
  const changed = PROFILE_FIELDS.filter(
    ({ key }) =>
      details[key].visibility !== saved.details[key].visibility ||
      typed(key) !== (saved.details[key].value ?? ""),
  );
  const dirty = scope !== saved.scope || changed.length > 0;
  // What was saved before may stay as it is, even when it looks odd.
  const issue = (key: ProfileFieldKey) =>
    retyped(key) ? detailIssue(key, typed(key)) : "";
  const kept =
    dirty &&
    JSON.stringify({
      scope: scope === saved.scope ? undefined : scope,
      details: Object.fromEntries(
        changed.map(({ key }) => [
          key,
          { value: typed(key), visibility: details[key].visibility },
        ]),
      ),
    });
  useEffect(() => {
    if (ready) keepProfileDraft(roll, kept);
  }, [ready, roll, kept]);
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
        setChecked(true);
        const wrong = PROFILE_FIELDS.find(({ key }) => issue(key));
        if (wrong) {
          const box = document.getElementById(field + wrong.key);
          box?.focus();
          // The bar at the bottom would cover what is wrong.
          box?.scrollIntoView?.({ block: "center" });
          return;
        }
        const form = new FormData(event.currentTarget);
        startTransition(() => submit(form));
      }}
    >
      <input type="hidden" name="roll" value={roll} />
      <fieldset id="audience" data-guide="audience" className="scroll-mt-4">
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
            const id = field + key;
            const wrong = checked && issue(key);
            const change = (value: string) =>
              setDetails({ ...details, [key]: { ...details[key], value } });
            return (
              <div key={key} className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor={id} className="text-base">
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
                {key === "bloodGroup" ? (
                  <Choice
                    id={id}
                    label={label}
                    name={key}
                    value={typed(key)}
                    options={bloodOptions(saved.details[key].value)}
                    onChange={change}
                    className="w-full text-base md:text-sm"
                  />
                ) : (
                  <Input
                    id={id}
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
                    value={typed(key)}
                    onChange={(e) => change(e.target.value)}
                    aria-invalid={!!wrong}
                    aria-describedby={wrong ? id + "issue" : undefined}
                  />
                )}
                {wrong && (
                  <p
                    id={id + "issue"}
                    role="alert"
                    className="text-destructive mt-1 text-sm"
                  >
                    {wrong}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
      {(dirty || pending || message) && (
        <div className="bg-sheet border-line shadow-overlay sticky bottom-0 flex min-h-16 flex-wrap items-center justify-end gap-2 rounded-xl border p-3">
          <p
            role="status"
            className={cn(
              "text-muted-foreground min-w-24 flex-1 text-sm",
              // A reason is too long to stand beside the buttons on a phone.
              message && message !== PROFILE_SAVED && "max-sm:basis-full",
            )}
          >
            {pending
              ? ""
              : dirty && (!message || message === PROFILE_SAVED)
                ? checked && changed.some(({ key }) => issue(key))
                  ? "Correct the marked details first."
                  : "Unsaved changes"
                : message}
          </p>
          {!pending && <SignInAgain message={message} />}
          {dirty && !pending && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setScope(saved.scope);
                setDetails(saved.details);
                setChecked(false);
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
