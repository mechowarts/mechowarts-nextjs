import { LogOut } from "lucide-react";
import { rollLogout } from "@/lib/roll-actions";
import { Button } from "@/components/ui/button";
export default function RollLogout({
  withLabel = false,
}: {
  withLabel?: boolean;
}) {
  return (
    <form action={rollLogout}>
      <Button
        type="submit"
        size={withLabel ? "default" : "icon-sm"}
        variant={withLabel ? "outline" : "ghost"}
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut />
        {withLabel ? "Sign out" : null}
      </Button>
    </form>
  );
}
