import { Mail, MapPin, Phone } from "lucide-react";
import type { PersonLine } from "@/components/shared/person-details";

/** Phone, email and office of a teacher or staff member. */
export function contactLines({
  phone,
  email,
  office,
}: {
  phone?: string;
  email?: string;
  office?: string;
}): PersonLine[] {
  const lines: PersonLine[] = [];
  if (phone)
    lines.push({
      icon: Phone,
      label: "Phone",
      text: phone,
      href: "tel:" + phone.replace(/^880/, "+880").replace(/[^+0-9]/g, ""),
    });
  if (email)
    lines.push({
      icon: Mail,
      label: "Email",
      text: email,
      href: "mailto:" + email,
    });
  lines.push({
    icon: MapPin,
    label: "Office",
    text: office || "Office not listed",
  });
  return lines;
}
