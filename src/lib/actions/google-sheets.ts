"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import type { ActionState } from "@/lib/actions/types";
import {
  clearSheetsConnection,
  getSheetsConnection,
  saveSpreadsheetId,
} from "@/lib/sheets/connection";
import {
  createSpreadsheet,
  isSheetsReady,
} from "@/lib/sheets/client";
import { parseSpreadsheetId } from "@/lib/sheets/oauth-config";

export async function setGoogleSpreadsheet(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Bạn cần đăng nhập" };
  }

  const raw = formData.get("spreadsheetUrl");
  if (typeof raw !== "string" || !raw.trim()) {
    return { error: "Nhập link hoặc ID Google Spreadsheet" };
  }

  const spreadsheetId = parseSpreadsheetId(raw);
  if (!spreadsheetId) {
    return { error: "Link hoặc ID spreadsheet không hợp lệ" };
  }

  const connection = await getSheetsConnection();
  if (!connection?.refreshToken) {
    return { error: "Hãy liên kết tài khoản Google trước" };
  }

  try {
    await saveSpreadsheetId(spreadsheetId);
    revalidatePath("/reports");
    return { success: "Đã lưu spreadsheet" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Không thể lưu spreadsheet";
    return { error: message };
  }
}

export async function createGoogleSpreadsheet(): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Bạn cần đăng nhập" };
  }

  const connection = await getSheetsConnection();
  if (!connection?.refreshToken) {
    return { error: "Hãy liên kết tài khoản Google trước" };
  }

  try {
    const spreadsheetId = await createSpreadsheet("English Center Reports");
    await saveSpreadsheetId(spreadsheetId);
    revalidatePath("/reports");
    return { success: "Đã tạo spreadsheet mới" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Không thể tạo spreadsheet";
    return { error: message };
  }
}

export async function disconnectGoogleSheets(): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Bạn cần đăng nhập" };
  }

  await clearSheetsConnection();
  revalidatePath("/reports");
  return { success: "Đã ngắt liên kết Google Sheets" };
}

export async function getSheetsConnectionStatus() {
  const connection = await getSheetsConnection();
  const ready = await isSheetsReady();
  return {
    oauthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    ),
    connected: Boolean(connection?.refreshToken),
    googleEmail: connection?.googleEmail ?? null,
    spreadsheetId: connection?.spreadsheetId ?? null,
    ready,
  };
}
