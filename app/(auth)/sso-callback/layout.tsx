import { notFound } from "next/navigation";
import { guestMode } from "@/lib/guest-rules";

// The guest copy has no Clerk, which this page needs.
export default function Layout({ children }: { children: React.ReactNode }) {
  if (guestMode()) notFound();
  return children;
}
