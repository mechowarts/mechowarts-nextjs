/** ০১২ becomes 012, since many keyboards here type Bangla digits. */
export const englishDigits = (text: string) =>
  text.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));

/** A Bangladeshi mobile number as 01712345678, however it was written. */
export function mobileNumber(text: string) {
  const digits = englishDigits(text)
    .replace(/[\s().-]/g, "")
    .replace(/^(?:\+|00)?88(?=01)/, "")
    .replace(/^\+?880(?=1)/, "0");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}
