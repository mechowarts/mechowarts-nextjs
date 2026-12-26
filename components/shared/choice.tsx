"use client";

import { useState, type ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Radix keeps "" for "nothing chosen", so an "All" option needs its own value.
const EMPTY = "__empty";

/** A value, its name, and a small picture to show beside the name. */
export type ChoiceOption = readonly [
  value: string,
  label: string,
  picture?: ReactNode,
];

/** Pick one option from a list. Give it a `name` to use it inside a form. */
export default function Choice({
  label,
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  id,
  placeholder,
  disabled,
  invalid,
  group,
  className,
}: {
  label: string;
  options: ChoiceOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  /** Shown while no option matches the value. */
  placeholder?: string;
  disabled?: boolean;
  /** Draws a red line around it. Say beside it what is wrong. */
  invalid?: boolean;
  /** The heading an option is under, in a long list. */
  group?: (value: string) => string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const selected = options.find(([option]) => option === chosen);
  const items = (some: ChoiceOption[]) =>
    some.map(([option, text, picture]) => (
      <SelectItem key={option} value={option || EMPTY}>
        {picture}
        {text}
      </SelectItem>
    ));
  return (
    <>
      {name && <input type="hidden" name={name} value={chosen} />}
      <Select
        value={selected ? chosen || EMPTY : ""}
        disabled={disabled}
        onValueChange={(next) => {
          if (!next) return;
          const picked = next === EMPTY ? "" : next;
          setOwn(picked);
          onChange?.(picked);
        }}
      >
        <SelectTrigger
          id={id}
          aria-label={label}
          aria-invalid={invalid || undefined}
          className={cn("min-w-0", className)}
        >
          {/* Radix only knows the text once the page has started, so without
              this the box is empty while the page loads. */}
          <SelectValue placeholder={placeholder ?? label}>
            {selected?.[2] ? (
              <>
                {selected[2]}
                <span className="min-w-0 truncate">{selected[1]}</span>
              </>
            ) : (
              selected?.[1]
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {group
            ? [...new Set(options.map(([option]) => group(option)))].map(
                (heading) => (
                  <SelectGroup key={heading}>
                    <SelectLabel>{heading}</SelectLabel>
                    {items(options.filter(([o]) => group(o) === heading))}
                  </SelectGroup>
                ),
              )
            : items(options)}
        </SelectContent>
      </Select>
    </>
  );
}
