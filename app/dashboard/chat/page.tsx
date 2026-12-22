import { requireStudent, getStudentSession } from "@/lib/student-session";
import { studentDirectory } from "@/lib/student-directory";
import { refreshChat } from "@/lib/chat/actions";
import { GROUP } from "@/lib/chat/model";
import Chat from "@/components/chat/chat";

export const metadata = { title: "Chat | Mechowarts" };

export default async function ChatPage() {
  await requireStudent();
  if ((await getStudentSession())?.pendingApproval) return null;
  const [directory, initial] = await Promise.all([
    studentDirectory(),
    refreshChat(GROUP),
  ]);
  return <Chat key={initial.me} initial={initial} {...directory} />;
}
