import { createClient } from "../../../lib/supabase/server";
import { logActivity, subjectFromPath } from "../../../lib/activity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Kevyt sivunäyttökirjaus kurssialueelta ("viimeksi nähty"). */
export async function POST(request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return new Response(null, { status: 204 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    // tyhjä runko on ok
  }
  const path = typeof body?.path === "string" && body.path.startsWith("/") ? body.path : null;

  await logActivity({
    userId: user.id,
    email: user.email,
    event: "view",
    subjectId: subjectFromPath(path),
    path,
  });
  return new Response(null, { status: 204 });
}
