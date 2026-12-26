import { cn } from "@/lib/utils";
import { showWhole } from "./show-whole";

/** A row of filters where one is always chosen, each with its count. */
export default function FilterPills({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar -mx-4.5 flex gap-2 overflow-x-auto px-4.5 py-0.5 lg:-mx-1 lg:flex-wrap lg:px-1"
    >
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          ref={option.value === value ? showWhole : undefined}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap max-lg:h-11",
            option.value === value
              ? "border-action bg-selected text-action"
              : "border-line text-ink hover:border-dash",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="font-normal tabular-nums">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
