import { Button } from "@/components/ui/button";
import { SIGNED_OUT } from "@/lib/signed-out";

/** Opens the sign in page in another tab, so what was typed stays here. */
export default function SignInAgain({ message }: { message: string }) {
  if (message !== SIGNED_OUT) return null;
  return (
    <Button
      asChild
      variant="outline"
      size="sm"
      className="text-foreground w-fit"
    >
      <a href="/sign-in" target="_blank">
        Sign in
      </a>
    </Button>
  );
}
