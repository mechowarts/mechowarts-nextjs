/** Shown above every page of the guest copy. */
export default function GuestBar() {
  return (
    <p className="bg-selected text-ink border-line flex shrink-0 flex-wrap justify-center gap-x-2 border-b px-4.5 py-2 text-center text-sm">
      <span>You’re a guest. Everyone here is made up.</span>
      <a
        href="https://discord.gg/RTSYg9SbFZ"
        target="_blank"
        rel="noreferrer"
        className="text-action font-semibold underline"
      >
        Tell us what to fix
      </a>
    </p>
  );
}
