import { requireStudent, getStudentSession } from "@/lib/student-session";
import { studentDirectory, studentRoll } from "@/lib/student-directory";
import { refreshChat } from "@/lib/chat/actions";
import { GROUP, isThreadId } from "@/lib/chat/model";
import Chat from "@/components/chat/chat";

export const metadata = { title: "Chat | Mechowarts" };

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string | string[] }>;
}) {
  await requireStudent();
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return null;
  const params = await searchParams;
  const requested = Array.isArray(params.thread)
    ? params.thread[0]
    : params.thread;
  const initialThread =
    isThreadId(requested) && requested !== studentRoll(session.profile)
      ? requested
      : GROUP;
  const [directory, initial] = await Promise.all([
    studentDirectory(),
    refreshChat(initialThread),
  ]);
  return (
    <Chat
      key={initial.me}
      initial={initial}
      initialThread={initialThread}
      {...directory}
    />
  );
}
