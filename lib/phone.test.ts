import { expect, it } from "vitest";
import { mobileNumber } from "./phone";

it("reads a mobile number however it is written", () => {
  for (const text of [
    "01712345678",
    "01712-345 678",
    "+880 1712-345678",
    "8801712345678",
    "008801712345678",
    "(+880) 1712 345678",
    "০১৭১২৩৪৫৬৭৮",
    "+৮৮০১৭১২৩৪৫৬৭৮",
  ])
    expect(mobileNumber(text), text).toBe("01712345678");
});

it("refuses what is not a mobile number", () => {
  for (const text of ["", "abc", "0171234567", "01112345678", "017123456789"])
    expect(mobileNumber(text), text).toBeNull();
});
