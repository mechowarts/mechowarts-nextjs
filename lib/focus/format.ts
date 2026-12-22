export function duration(minutes: number) {
  return minutes < 60
    ? minutes + "m"
    : Math.floor(minutes / 60) +
        "h" +
        (minutes % 60 ? " " + (minutes % 60) + "m" : "");
}
export function countdown(ms: number) {
  const seconds = Math.ceil(Math.max(ms, 0) / 1000);
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
