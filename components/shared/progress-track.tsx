const MOST_SEGMENTS = 12;

/**
 * Finished topics in brass, the rest dashed. It is hidden from screen readers,
 * so always write the count beside it.
 */
export default function ProgressTrack({
  done,
  total,
  plain = total > MOST_SEGMENTS,
}: {
  done: number;
  total: number;
  /** One solid bar instead of a segment for each topic. */
  plain?: boolean;
}) {
  if (plain)
    return (
      <span
        aria-hidden
        className="bg-steel block h-2 w-full overflow-hidden rounded-xs"
      >
        <span
          className="bg-earned block h-full transition-[width] duration-300"
          style={{ width: total ? (done * 100) / total + "%" : 0 }}
        />
      </span>
    );
  return (
    <span aria-hidden className="flex w-full gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={
            "h-3 flex-1 rounded-xs border-[1.5px] transition-colors duration-300 " +
            (i < done ? "border-earned bg-earned" : "border-dash border-dashed")
          }
        />
      ))}
    </span>
  );
}
