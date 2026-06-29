"use client";

import { useEffect, useState } from "react";
import { revokeParentAccessToken } from "@/lib/actions/parent-tokens";
import { CopyButton } from "@/components/shared/copy-button";
import { Button } from "@/components/ui/button";

type ParentToken = {
  id: string;
  token: string;
  label: string | null;
  revokedAt: Date | null;
  createdAt: Date;
};

type ParentPortalLinksProps = {
  studentId: string;
  tokens: ParentToken[];
};

export function ParentPortalLinks({ studentId, tokens }: ParentPortalLinksProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const activeTokens = tokens.filter((token) => !token.revokedAt);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <div className="space-y-3">
      {activeTokens.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có link phụ huynh active</p>
      ) : (
        activeTokens.map((token) => {
          const url = origin
            ? `${origin}/parent/${token.token}`
            : `/parent/${token.token}`;

          return (
            <div key={token.id} className="rounded-lg border p-3 text-sm">
              <p className="font-medium">{token.label ?? "Link phụ huynh"}</p>
              <p className="mt-1 break-all text-xs text-muted-foreground">{url}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <CopyButton text={url} label="Copy link" />
                <form
                  action={async () => {
                    setPendingId(token.id);
                    await revokeParentAccessToken(token.id, studentId);
                    setPendingId(null);
                  }}
                >
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    disabled={pendingId === token.id}
                  >
                    {pendingId === token.id ? "Đang thu hồi..." : "Thu hồi"}
                  </Button>
                </form>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
