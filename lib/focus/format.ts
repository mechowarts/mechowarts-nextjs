export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && hours + " h", (rest || !hours) && rest + " min"]
    .filter(Boolean)
    .join(" ");
}
export function countdown(ms: number) {
  const seconds = Math.ceil(Math.max(ms, 0) / 1000);
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
