"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addStaff } from "@/lib/staff-actions";

const fields = [
  { name: "name", label: "Name", maxLength: 160, required: true },
  { name: "role", label: "Role", maxLength: 120 },
  { name: "contact", label: "Contact", maxLength: 160 },
];

export default function StaffAddForm() {
  const [message, submit, pending] = useActionState(addStaff, "");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden /> Add staff
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a staff member</DialogTitle>
          <DialogDescription>
            For someone who is missing from the RUET directory.
          </DialogDescription>
        </DialogHeader>
        <form action={submit} className="grid gap-4">
          {fields.map(({ label, ...field }) => (
            <div key={field.name} className="grid gap-2">
              <Label htmlFor={"staff-" + field.name}>{label}</Label>
              <Input id={"staff-" + field.name} {...field} />
            </div>
          ))}
          {message && (
            <p role="status" className="text-sm">
              {message}
            </p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Adding…" : "Add staff member"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
