import { createClient } from "../../../lib/supabase/server";
import { isAdminEmail } from "../../../lib/admin";
import { getAccessibleSubjectIds } from "../../../lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Navigaation tila: kirjautunut? maksanut asiakas? admin? */
export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) return Response.json({ loggedIn: false, member: false, admin: false });

    const subjectIds = await getAccessibleSubjectIds(user.email);
    return Response.json({
      loggedIn: true,
      member: subjectIds.length > 0,
      admin: isAdminEmail(user.email),
    });
  } catch {
    return Response.json({ loggedIn: false, member: false, admin: false });
  }
}
