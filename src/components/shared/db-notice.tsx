import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DbNotice() {
  return (
    <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
      <CardHeader>
        <CardTitle className="text-base">Chưa kết nối database</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p>
          Thêm <code className="rounded bg-muted px-1">DATABASE_URL</code> vào{" "}
          <code className="rounded bg-muted px-1">.env.local</code>, sau đó chạy{" "}
          <code className="rounded bg-muted px-1">npm run db:push</code>.
        </p>
      </CardContent>
    </Card>
  );
}
