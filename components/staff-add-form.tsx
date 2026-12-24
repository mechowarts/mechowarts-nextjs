"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addStaff } from "@/lib/staff-actions";

export default function StaffAddForm() {
  const [message, submit, pending] = useActionState(addStaff, "");
  return (
    <form
      action={submit}
      className="border-line grid items-end gap-4 border-t py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <div className="grid gap-1">
        <label className="text-sm font-medium" htmlFor="staff-name">
          Name
        </label>
        <Input id="staff-name" name="name" maxLength={160} required />
      </div>
      <div className="grid gap-1">
        <label className="text-sm font-medium" htmlFor="staff-role">
          Role
        </label>
        <Input id="staff-role" name="role" maxLength={120} />
      </div>
      <div className="grid gap-1">
        <label className="text-sm font-medium" htmlFor="staff-contact">
          Contact
        </label>
        <Input id="staff-contact" name="contact" maxLength={160} />
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add staff"}
        </Button>
      </div>
      {message && (
        <p role="status" className="col-span-full text-sm">
          {message}
        </p>
      )}
    </form>
  );
}
