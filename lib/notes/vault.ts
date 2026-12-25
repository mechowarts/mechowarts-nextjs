import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";

const IV = 12;
const TAG = 16;

function masterKey() {
  const key = Buffer.from(process.env.NOTES_KEY ?? "", "base64");
  return key.length === 32 ? key : null;
}

/** Paid notes need a key. Without one they are not offered at all. */
export const vaultReady = () => !!masterKey();

/** Every note has its own key, so nothing else has to be stored or lost. */
function keyFor(noteId: string) {
  const master = masterKey();
  if (!master) throw new Error("NOTES_KEY is missing or is not 32 bytes.");
  return Buffer.from(hkdfSync("sha256", master, noteId, "note pages", 32));
}

/** Ties a page to its place, so pages can't be swapped in the database. */
const place = (noteId: string, page: number) =>
  Buffer.from(noteId + ":" + page);

/** The random start, the seal, then the encrypted picture. */
export function lockPage(noteId: string, page: number, picture: Buffer) {
  const iv = randomBytes(IV);
  const cipher = createCipheriv("aes-256-gcm", keyFor(noteId), iv);
  cipher.setAAD(place(noteId, page));
  const body = Buffer.concat([cipher.update(picture), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

/** The picture again. Throws when anything about it was changed. */
export function openPage(noteId: string, page: number, locked: Buffer) {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    keyFor(noteId),
    locked.subarray(0, IV),
    { authTagLength: TAG },
  );
  decipher.setAAD(place(noteId, page));
  decipher.setAuthTag(locked.subarray(IV, IV + TAG));
  return Buffer.concat([
    decipher.update(locked.subarray(IV + TAG)),
    decipher.final(),
  ]);
}
