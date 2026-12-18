import { LogOut } from "lucide-react";
import { rollLogout } from "@/lib/roll-actions";
import { Button } from "@/components/ui/button";
export default function RollLogout() {
  return (
    <form action={rollLogout}>
      <Button
        type="submit"
        size="icon-sm"
        variant="ghost"
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut />
      </Button>
    </form>
  );
}
