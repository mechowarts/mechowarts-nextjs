import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { UserRound } from "lucide-react";

const sizes = {
  xs: "size-5",
  sm: "size-6",
  default: "size-8",
  md: "size-10",
  lg: "size-16 *:data-[slot=avatar-fallback]:text-section",
  xl: "size-28 *:data-[slot=avatar-fallback]:text-title",
};

/** Someone's picture in a circle, or their initials. */
export default function TeacherAvatar({
  name,
  photo,
  size = "default",
  className,
}: {
  name: string;
  photo?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const letters = initials(name);
  return (
    <Avatar className={cn(sizes[size], className)} aria-hidden="true">
      <AvatarImage
        src={photo}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="object-top"
      />
      <AvatarFallback className="bg-selected text-action text-sm font-semibold">
        {/* Letters this small can't be read, and the name sits beside it. */}
        {size === "xs" || size === "sm" ? (
          <UserRound className="size-3" />
        ) : name === "Teacher not set" ? (
          "?"
        ) : (
          letters || <UserRound className="size-1/2" />
        )}
      </AvatarFallback>
    </Avatar>
  );
}
