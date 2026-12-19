import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export default function TeacherAvatar({
  name,
  photo,
  compact = false,
}: {
  name: string;
  photo?: string;
  compact?: boolean;
}) {
  const words = name
    .replace(/^(Dr|Prof|Md)\.?\s+/i, "")
    .trim()
    .split(/\s+/);
  const initials =
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : name.slice(0, 2);
  return (
    <Avatar className={compact ? "size-5" : "size-8"} aria-hidden="true">
      <AvatarImage
        src={photo}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="object-top"
      />
      <AvatarFallback
        className={cn(
          "bg-secondary text-secondary-foreground font-semibold",
          compact ? "text-[9px]" : "text-xs",
        )}
      >
        {name === "Teacher not set" ? "?" : initials.toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
