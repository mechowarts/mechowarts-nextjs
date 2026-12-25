/** Limits and wording that the page needs too, so nothing heavy in here. */
export const LOWEST_PRICE = 50;
export const HIGHEST_PRICE = 5000;
export const MOST_DAYS = 30;
export const MOST_OPEN = 5;
export const MOST_TOPICS = 20;
export const LENGTHS = [30, 45, 60, 90, 120, 150, 180];

export const places = {
  online: "Online",
  person: "In person",
  either: "Either is fine",
} as const;
export type Place = keyof typeof places;

/** Tutors help their own series and younger ones. Rolls start with the series. */
export const mayTeach = (tutorSeries: string, studentRoll: string) =>
  tutorSeries <= studentRoll.slice(0, 2);

export const taka = (amount: number) =>
  amount.toLocaleString("en-US") + " taka";

export function lengthText(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return [
    hours && hours + (hours === 1 ? " hour" : " hours"),
    minutes % 60 && (minutes % 60) + " minutes",
  ]
    .filter(Boolean)
    .join(" ");
}
