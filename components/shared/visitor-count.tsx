"use client";

import { Analytics } from "@vercel/analytics/next";
import { pageAddress } from "@/lib/page-address";

/** Counts visits to each page, without cookies or anything about the student. */
export default function VisitorCount() {
  return (
    <Analytics
      beforeSend={(event) => ({ ...event, url: pageAddress(event.url) })}
    />
  );
}
