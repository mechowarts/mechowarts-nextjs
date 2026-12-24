import { Bot } from "lucide-react";
export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="bg-primary grid size-8 shrink-0 place-items-center rounded-md">
        <Bot className="text-primary-foreground size-4" aria-hidden />
      </span>
      {!compact && (
        <span className="text-foreground truncate text-base font-bold tracking-tight">
          Mechowarts
        </span>
      )}
    </span>
  );
}
