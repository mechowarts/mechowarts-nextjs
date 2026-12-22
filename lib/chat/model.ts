export interface Person {
  roll: string;
  name: string;
  image: string | null;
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
