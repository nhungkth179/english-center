import { getValidParentToken } from "@/lib/parent/queries";
import { buildParentPortalData } from "@/lib/parent/portal-data";
import { isDbConfigured } from "@/lib/db";

type ParentApiProps = {
  params: Promise<{ token: string }>;
};

export async function GET(_request: Request, { params }: ParentApiProps) {
  const { token } = await params;

  if (!isDbConfigured()) {
    return Response.json({ error: "Database not configured" }, { status: 503 });
  }

  const access = await getValidParentToken(token);
  if (!access) {
    return Response.json({ error: "Invalid or expired token" }, { status: 404 });
  }

  const data = await buildParentPortalData(access.student);
  return Response.json(data);
}
