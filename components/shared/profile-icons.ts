import {
  Droplet,
  GraduationCap,
  Link2,
  MapPin,
  Phone,
  School,
  type LucideIcon,
} from "lucide-react";
import type { ProfileFieldKey } from "@/lib/student-profile";

/** The same icon for a detail on your profile and on the Students page. */
export const profileIcons: Record<ProfileFieldKey, LucideIcon> = {
  bloodGroup: Droplet,
  school: School,
  college: GraduationCap,
  hometown: MapPin,
  whatsapp: Phone,
  facebook: Link2,
};
