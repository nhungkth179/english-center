import {
  createParentAccessToken,
} from "@/lib/actions/parent-tokens";
import { listParentTokensForStudent } from "@/lib/parent/queries";
import { ParentPortalLinks } from "@/components/students/parent-portal-links";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ParentPortalPanelProps = {
  studentId: string;
};

export async function ParentPortalPanel({ studentId }: ParentPortalPanelProps) {
  const tokens = await listParentTokensForStudent(studentId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Link xem cho phụ huynh</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Tạo link read-only để phụ huynh xem điểm danh, học phí và ghi chú — không cần đăng nhập.
        </p>
        <form
          action={async () => {
            "use server";
            await createParentAccessToken(studentId);
          }}
        >
          <Button type="submit" size="sm">
            Tạo link mới
          </Button>
        </form>
        <ParentPortalLinks studentId={studentId} tokens={tokens} />
        <p className="text-xs text-muted-foreground">
          API read-only: <code>/api/parent/[token]</code>
        </p>
      </CardContent>
    </Card>
  );
}
