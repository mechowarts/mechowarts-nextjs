import { MessageSquare } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Chat | Mechowarts" };

export default async function ChatPage() {
  await requireStudent();
  return (
    <ComingSoon icon={MessageSquare}>
      A place to discuss coursework and share updates with classmates.
    </ComingSoon>
  );
}
