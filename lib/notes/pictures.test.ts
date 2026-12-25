import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { beforeEach, expect, it, vi } from "vitest";
import { cleanPicture, markPicture } from "./pictures";
import { lockPage, openPage, vaultReady } from "./vault";

vi.mock("server-only", () => ({}));
beforeEach(() => vi.stubEnv("NOTES_KEY", randomBytes(32).toString("base64")));

const NOTE = "0a5f2c3e-1111-4222-8333-444455556666";
const photo = (width = 2400, height = 1200) =>
  sharp({ create: { width, height, channels: 3, background: "#eee" } })
    .jpeg()
    .toBuffer();

it("locks a page to its note and place", () => {
  const picture = Buffer.from("a picture of a page");
  const locked = lockPage(NOTE, 2, picture);
  expect(locked.includes(picture)).toBe(false);
  expect(openPage(NOTE, 2, locked).equals(picture)).toBe(true);
  expect(lockPage(NOTE, 2, picture).equals(locked)).toBe(false);
  expect(() => openPage(NOTE, 3, locked)).toThrow();
  expect(() => openPage(NOTE.replace("0a", "0b"), 2, locked)).toThrow();
  locked[locked.length - 1] ^= 1;
  expect(() => openPage(NOTE, 2, locked)).toThrow();
});

it("needs the right key", () => {
  const locked = lockPage(NOTE, 1, Buffer.from("x"));
  vi.stubEnv("NOTES_KEY", randomBytes(32).toString("base64"));
  expect(() => openPage(NOTE, 1, locked)).toThrow();
  vi.stubEnv("NOTES_KEY", "short");
  expect(vaultReady()).toBe(false);
  expect(() => lockPage(NOTE, 1, Buffer.from("x"))).toThrow(/NOTES_KEY/);
});

it("makes its own picture from a photo, and refuses anything else", async () => {
  const clean = await cleanPicture(await photo());
  expect(clean).toMatchObject({ width: 1600, height: 800 });
  expect((await sharp(clean!.data).metadata()).format).toBe("webp");
  expect(await cleanPicture(Buffer.from("%PDF-1.7 not a picture"))).toBeNull();
  expect(await cleanPicture(Buffer.alloc(0))).toBeNull();
});

it("draws the viewer's roll into the picture", async () => {
  const page = (await cleanPicture(await photo(700, 900)))!.data;
  const raw = (data: Buffer) => sharp(data).greyscale().raw().toBuffer();
  const [plain, one, other] = await Promise.all([
    raw(page),
    raw(await markPicture(page, "2408010")),
    raw(await markPicture(page, "2408011")),
  ]);
  expect(one.length).toBe(plain.length);
  const changed = one.filter((value, i) => Math.abs(value - plain[i]) > 20);
  expect(changed.length).toBeGreaterThan(2000);
  expect(one.equals(other)).toBe(false);
});
