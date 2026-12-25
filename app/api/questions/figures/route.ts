import { createHash } from "node:crypto";
import { and, count, eq, gte } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { questionFigures } from "@/db/schema";
import { cleanPicture } from "@/lib/notes/pictures";
import { getScheduleAccess } from "@/lib/schedule/access";

const MOST_BYTES = 3_000_000;
const MOST_A_DAY = 30;

const refuse = (status: number, error: string) =>
  Response.json({ error }, { status });

/** Takes a picture for a question and answers with its id and size. */
export async function POST(request: Request) {
  try {
    const access = await getScheduleAccess();
    if (!access) return refuse(401, "Sign in again to add a picture.");
    // Another site can't send this type without asking first.
    if (request.headers.get("content-type") !== "application/octet-stream")
      return refuse(415, "This is not a picture we can read.");
    if (Number(request.headers.get("content-length")) > MOST_BYTES)
      return refuse(413, "This picture is over 3 MB.");
    const sent = Buffer.from(await request.arrayBuffer());
    if (sent.length > MOST_BYTES)
      return refuse(413, "This picture is over 3 MB.");
    const clean = await cleanPicture(sent);
    if (!clean) return refuse(415, "This is not a picture we can read.");
    const db = getScheduleDb();
    const roll = access.studentId.slice(8);
    const [{ today }] = await db
      .select({ today: count() })
      .from(questionFigures)
      .where(
        and(
          eq(questionFigures.addedBy, roll),
          gte(questionFigures.createdAt, new Date(Date.now() - 86_400_000)),
        ),
      );
    if (today >= MOST_A_DAY)
      return refuse(429, "You have added a lot of pictures today.");
    const hash = createHash("sha256").update(clean.data).digest("hex");
    const values = { hash, type: "webp" as const, data: clean.data };
    const [figure] = await db
      .insert(questionFigures)
      .values({ ...values, addedBy: roll })
      // The same picture again: answer with the one we have.
      .onConflictDoUpdate({ target: questionFigures.hash, set: { hash } })
      .returning({ id: questionFigures.id });
    return Response.json({
      id: figure.id,
      width: clean.width,
      height: clean.height,
    });
  } catch (error) {
    console.error(
      "Adding a question picture failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return refuse(500, "This picture could not be added.");
  }
}
