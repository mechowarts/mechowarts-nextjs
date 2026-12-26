export interface Person {
  roll: string;
  name: string;
  image: string | null;
}
export interface ChatRoom {
  roll: string;
  name: string;
  /** Roll numbers of everyone in it. */
  members: string[];
}
export interface ChatMessage {
  id: number;
  sender: string;
  groupId?: string | null;
  recipient: string | null;
  body: string;
  createdAt: string;
}
export function isRoom(thread: string) {
  return thread === GROUP || thread.includes("-");
}
export const MESSAGE_LIMIT = 4000;
export const GROUP = "series";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isThreadId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    (value === GROUP ||
      UUID_PATTERN.test(value) ||
      /^\d{2}08\d{3}$/.test(value))
  );
}
export function threadFor(message: ChatMessage, me: string) {
  return (
    message.groupId ??
    (message.recipient === null
      ? GROUP
      : message.sender === me
        ? message.recipient
        : message.sender)
  );
}
export function mergeMessages(
  previous: ChatMessage[],
  incoming: ChatMessage[],
) {
  const messages = new Map(previous.map((m) => [m.id, m]));
  for (const message of incoming) messages.set(message.id, message);
  return [...messages.values()].sort((a, b) => a.id - b.id);
}
