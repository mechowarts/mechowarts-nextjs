import { formatShortDate } from "@/lib/schedule/dates";
import { lengthText, places, taka, type Place } from "@/lib/tutoring/words";

type Request = {
  course: { code: string; title: string };
  topics: string[];
  body: string;
  requirements: string | null;
  budget: number | null;
  place: Place;
  until: string;
  bids: number;
};

export const bidCount = (bids: number) =>
  bids ? bids + (bids === 1 ? " bid" : " bids") : "No bids yet";

/** Everything a request says, for its side panel. */
export function RequestDetails({
  request,
  own = false,
}: {
  request: Request;
  own?: boolean;
}) {
  const lines = [
    [
      "Topics",
      request.topics.length ? request.topics.join(", ") : "The whole course",
    ],
    [own ? "What you need" : "What they need", request.body],
    ["Requirements", request.requirements],
    ["Budget", request.budget && "Up to " + taka(request.budget)],
    ["Where", places[request.place]],
    ["Last day for bids", formatShortDate(request.until)],
  ] as const;
  return (
    <dl className="border-line divide-line divide-y border-y">
      {lines.map(
        ([label, text]) =>
          text && (
            <div key={label} className="py-3">
              <dt className="text-muted-foreground text-sm">{label}</dt>
              <dd className="text-base wrap-anywhere whitespace-pre-line">
                {text}
              </dd>
            </div>
          ),
      )}
    </dl>
  );
}

export const offerText = (offer: { price: number; minutes: number }) =>
  taka(offer.price) + " for " + lengthText(offer.minutes);
