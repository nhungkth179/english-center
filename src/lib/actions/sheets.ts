"use server";

import { auth } from "@/auth";
import type { ActionState } from "@/lib/actions/types";
import { isSheetsReady } from "@/lib/sheets/client";
import { isGoogleOAuthConfigured } from "@/lib/sheets/oauth-config";
import { syncAllSheetsToGoogle } from "@/lib/sheets/sync";

export async function syncSheetsNow(
  _prev: ActionState,
): Promise<ActionState & { syncedAt?: string; tabs?: string }> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Bạn cần đăng nhập để sync" };
  }

  if (!isGoogleOAuthConfigured()) {
    return {
      error:
        "Chưa cấu hình Google OAuth. Thêm GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET vào .env.local",
    };
  }

  if (!(await isSheetsReady())) {
    return {
      error:
        "Chưa sẵn sàng sync. Liên kết Google và chọn hoặc tạo spreadsheet trước.",
    };
  }

  try {
    const result = await syncAllSheetsToGoogle();
    const tabsSummary = result.tabs
      .map((tab) => `${tab.name}: ${tab.rows} dòng`)
      .join(" · ");

    return {
      success: `Đã sync lúc ${new Date(result.syncedAt).toLocaleString("vi-VN")}`,
      syncedAt: result.syncedAt,
      tabs: tabsSummary,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Không thể sync Google Sheets";
    return { error: message };
  }
}
