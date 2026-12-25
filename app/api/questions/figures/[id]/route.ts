import { eq } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { questionFigures } from "@/db/schema";
import { getScheduleAccess } from "@/lib/schedule/access";

const headers = {
  // A picture never changes: a new one gets a new address.
  "Cache-Control": "private, max-age=31536000, immutable",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  // Opened on its own, a drawing can't run or load anything.
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; sandbox",
};
const refuse = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) return refuse(404);
    if (!(await getScheduleAccess())) return refuse(401);
    const [figure] = await getScheduleDb()
      .select({ type: questionFigures.type, data: questionFigures.data })
      .from(questionFigures)
      .where(eq(questionFigures.id, id));
    if (!figure) return refuse(404);
    return new Response(new Uint8Array(figure.data), {
      headers: {
        ...headers,
        ...(figure.type === "svg"
          ? { "Content-Type": "image/svg+xml", "Content-Encoding": "gzip" }
          : { "Content-Type": "image/webp" }),
      },
    });
  } catch (error) {
    console.error(
      "Opening a question picture failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return refuse(500);
  }
}
