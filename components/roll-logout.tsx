import { LogOut } from "lucide-react";
import { rollLogout } from "@/lib/roll-actions";
import { Button } from "@/components/ui/button";

export default function RollLogout() {
  return (
    <form action={rollLogout}>
      <Button variant="outline">
        <LogOut aria-hidden />
        Sign out
      </Button>
    </form>
  );
}
