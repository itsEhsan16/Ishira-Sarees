import { getUser } from "@/lib/auth";
import { saveImage } from "@/lib/storage";

/** Admin photo upload (a route handler, so large images aren't held to the 1 MB action limit). */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user?.isAdmin) return new Response("Not found", { status: 404 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ ok: false, error: "No file." }, { status: 400 });
  const r = await saveImage(file);
  return Response.json(r, { status: r.ok ? 200 : 400 });
}
