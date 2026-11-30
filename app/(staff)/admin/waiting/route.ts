import { isStaff } from "@/lib/auth/guard";
import { getSessionUser } from "@/lib/auth/session";
import { waitingJobs } from "@/lib/admin/stats";

/** How many jobs wait for a driver; polled by the console to alert the dispatcher. */
export async function GET() {
  const user = await getSessionUser();
  if (!user || !isStaff(user)) return new Response("Not allowed", { status: 403 });
  return Response.json({ waiting: await waitingJobs() }, { headers: { "Cache-Control": "no-store" } });
}
