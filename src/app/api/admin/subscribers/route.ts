import { getUser } from "@/lib/auth";
import { db } from "@/lib/data";

const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;

/** Subscribers as a CSV file, for an email tool. Admin only. */
export async function GET() {
  const user = await getUser();
  if (!user?.isAdmin) return new Response("Not found", { status: 404 });
  const rows = (await db.subscribers.list()).map((s) => [s.email, s.source, s.createdAt].map(cell).join(","));
  return new Response(["email,source,signed_up", ...rows].join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="ishira-subscribers.csv"', "cache-control": "no-store" },
  });
}
