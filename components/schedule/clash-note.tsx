/** What else is at the same time. It is said before saving, never refused. */
export default function ClashNote({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  return (
    <div
      role="status"
      className="bg-warning-surface flex flex-col gap-1 rounded-lg px-3 py-2 text-sm"
    >
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </div>
  );
}
