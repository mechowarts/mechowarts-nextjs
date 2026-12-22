import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { labLabels } from "@/lib/schedule/groups";
import type { LabGroup } from "@/lib/schedule/types";

export default function LabGroupPicker({
  label = "Lab group",
  value,
  onChange,
  id,
  disabled,
}: {
  label?: string;
  value: LabGroup | null;
  onChange: (value: LabGroup | null) => void;
  id: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        disabled={disabled}
        value={value ?? "all"}
        onValueChange={(v) => onChange(v === "all" ? null : (v as LabGroup))}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="all">All rolls</SelectItem>
            {Object.entries(labLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
