import { expect, it } from "vitest";
import { wayBack, withWayBack } from "./way-back";

it.each([
  "/dashboard",
  "/dashboard/notes?note=14eee26b-fc40-4205-b8fa-09227c36e5c6",
  "/dashboard/theories?level=2-2&course=EEE+2297",
])("keeps %s", (address) => {
  expect(wayBack(address)).toBe(address);
  // Clerk sends the full address of the page.
  expect(wayBack("https://mechowarts.vercel.app" + address)).toBe(address);
});

it.each([
  undefined,
  null,
  "",
  ["/dashboard/notes", "/dashboard/chat"],
  "//evil.example",
  "//evil.example/x",
  "/\\evil.example",
  "\\\\evil.example",
  "/\t/evil.example",
  "\n//evil.example",
  "///evil.example",
  "https://evil.example",
  "https:evil.example",
  "https:/evil.example",
  "https://dashboard/evil",
  "http://[bad",
  "javascript:alert(1)",
  "javascript://dashboard/%0aalert(1)",
  "data:text/html,x",
  "%2F%2Fevil.example",
  "%5C%5Cevil.example",
  "https%3A%2F%2Fevil.example",
  "/%2F%2Fevil.example",
  "/%5Cevil.example",
  "/dashboard/..//evil.example",
  "/dashboard/%2e%2e//evil.example",
  "/dashboard/../sign-in",
  "/dashboards",
  "/dashboard.evil.example",
  "/sign-in?redirect_url=/dashboard",
  "/api/notifications",
])("opens Today instead of %j", (address) => {
  expect(wayBack(address)).toBe("/dashboard");
});

// They look odd but can only open a page of this site.
it.each([
  "https://evil.example/dashboard/notes",
  "//evil.example/dashboard/notes",
  "/\\evil.example/dashboard/notes",
  "https://mechowarts.example@evil.example/dashboard/notes",
  "javascript:/dashboard/notes",
])("keeps only the path of %s", (address) => {
  expect(wayBack(address)).toBe("/dashboard/notes");
});

it("stays on this site whatever follows the path", () => {
  for (const address of [
    "/dashboard//evil.example",
    "/dashboard/%2F%2Fevil.example",
    "/dashboard/x?to=//evil.example",
    "/dashboard/\r\nLocation: https://evil.example",
  ]) {
    const back = wayBack(address);
    expect(back).toMatch(/^\/dashboard\/\S+$/);
    expect(new URL(back, "https://here.example").host).toBe("here.example");
  }
});

it("carries the way back through a step", () => {
  expect(withWayBack("/sso-callback", "/dashboard")).toBe("/sso-callback");
  const back = "/dashboard/theories?level=2-2&course=EEE+2297";
  const step = withWayBack("/sign-in?error=student-email", back);
  const params = new URL(step, "https://here.example").searchParams;
  expect(params.get("error")).toBe("student-email");
  expect(wayBack(params.get("redirect_url"))).toBe(back);
});
