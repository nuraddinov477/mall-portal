import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase";

// GET /api/health: is the app up, which version runs, in which region,
// and can it read the database. Used after every deploy.
export async function GET() {
  await connection(); // run on each request, never prerender

  let database: "ok" | "error" = "ok";
  try {
    const { error } = await createPublicClient()
      .from("mall_info")
      .select("id", { head: true, count: "exact" });
    if (error) database = "error";
  } catch {
    database = "error";
  }

  return Response.json(
    {
      status: database === "ok" ? "ok" : "degraded",
      version: process.env.APP_VERSION,
      region: process.env.VERCEL_REGION ?? "local",
      database,
    },
    {
      status: database === "ok" ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
