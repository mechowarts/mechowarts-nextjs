import { expect, it } from "vitest";
import { contactLink } from "./contact-links";

it("opens a WhatsApp chat however the number is written", () => {
  for (const written of [
    "01712345678",
    "1712345678",
    "+880 1712-345678",
    "8801712345678",
    "008801712345678",
    "+880 (0)1712 345678",
    "+৮৮০ ১৭১২-৩৪৫৬৭৮",
    "০১৭১২৩৪৫৬৭৮",
    "https://wa.me/8801712345678",
    "wa.me/+8801712345678",
  ])
    expect(contactLink("whatsapp", written), written).toBe(
      "https://wa.me/8801712345678",
    );
  expect(contactLink("whatsapp", "+44 7700 900123")).toBe(
    "https://wa.me/447700900123",
  );
  for (const written of ["123", "ask me", "javascript:alert(1)", "0171234"])
    expect(contactLink("whatsapp", written), written).toBeUndefined();
});

it("opens a Facebook profile from an address or a username, and nothing else", () => {
  expect(contactLink("facebook", "facebook.com/some.one")).toBe(
    "https://facebook.com/some.one",
  );
  expect(
    contactLink("facebook", "http://m.facebook.com/profile.php?id=100"),
  ).toBe("https://m.facebook.com/profile.php?id=100");
  expect(contactLink("facebook", "https://www.fb.com/share/abc/")).toBe(
    "https://www.fb.com/share/abc/",
  );
  expect(contactLink("facebook", "@some.one")).toBe(
    "https://www.facebook.com/some.one",
  );
  for (const written of [
    "Some One",
    "facebook.com",
    "facebook.com.evil.test/x",
    "https://evil.test/facebook.com",
    "javascript:alert(1)",
  ])
    expect(contactLink("facebook", written), written).toBeUndefined();
});

it("leaves other details as text", () => {
  expect(contactLink("hometown", "Rajshahi")).toBeUndefined();
});
