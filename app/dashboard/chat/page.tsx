import { requireStudent, getStudentSession } from "@/lib/student-session";
import { studentDirectory } from "@/lib/student-directory";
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
  if ((await getStudentSession())?.pendingApproval) return null;
  const [directory, initial, params] = await Promise.all([
    studentDirectory(),
    refreshChat(GROUP),
    searchParams,
  ]);
  const requested = Array.isArray(params.thread)
    ? params.thread[0]
    : params.thread;
  const initialThread = isThreadId(requested) ? requested : GROUP;
  return (
    <Chat
      key={initial.me}
      initial={initial}
      initialThread={initialThread}
      {...directory}
    />
  );
}
