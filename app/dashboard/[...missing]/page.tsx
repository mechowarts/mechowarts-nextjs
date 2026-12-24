import { notFound } from "next/navigation";

// Unknown dashboard addresses keep the menu instead of the bare site-wide 404.
export default function MissingPage() {
  notFound();
}
