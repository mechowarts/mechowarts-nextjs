import { englishDigits } from "./phone";
import type { ProfileFieldKey } from "./student-profile";

/** A chat link for a number written in any of the usual ways. */
function whatsappLink(value: string) {
  const link =
    /^(?:https?:\/\/)?(?:wa\.me\/|(?:api|web)\.whatsapp\.com\/send\/?\?phone=)\+?(\d{8,15})\b/i.exec(
      value,
    );
  if (link) return "https://wa.me/" + link[1];
  // Only a number: letters mean it is something else.
  if (!/^[+\d\s().-]+$/.test(value)) return;
  let digits = value.replace(/\D/g, "").replace(/^00/, "");
  // Local numbers: 01712345678, or 1712345678 without the zero.
  if (/^01\d{9}$/.test(digits)) digits = "88" + digits;
  else if (/^1[3-9]\d{8}$/.test(digits) && !value.startsWith("+"))
    digits = "880" + digits;
  // +880 (0)1712345678 is a common way to write one zero too many.
  digits = digits.replace(/^88001/, "8801");
  if (/^[1-9]\d{7,14}$/.test(digits)) return "https://wa.me/" + digits;
}

const FACEBOOK = /^(?:[a-z-]+\.)?(?:facebook\.com|fb\.com|fb\.me|m\.me)$/;

/** A profile link from an address or a username. A plain name has none. */
function facebookLink(value: string) {
  if (/^@?[a-z\d.]{5,50}$/i.test(value) && !/\.(com|me)$/i.test(value))
    return "https://www.facebook.com/" + value.replace("@", "");
  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : "https://" + value,
    );
    if (FACEBOOK.test(url.hostname) && url.pathname.length > 1) {
      url.protocol = "https:";
      return url.href;
    }
  } catch {}
}

/** Where a profile detail leads, when it is something you can open. */
export function contactLink(key: ProfileFieldKey, value: string) {
  if (key === "whatsapp") return whatsappLink(englishDigits(value.trim()));
  if (key === "facebook") return facebookLink(value.trim());
}
