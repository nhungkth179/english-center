import { google } from "googleapis";
import {
  getAuthenticatedOAuth2Client,
  getSheetsConnection,
  isSheetsReady,
} from "@/lib/sheets/connection";
import {
  getSpreadsheetUrlFromId,
  isGoogleOAuthConfigured,
} from "@/lib/sheets/oauth-config";

export const SHEET_TABS = {
  students: "Students",
  classRoster: "Class_Roster",
  attendanceMonthly: "Attendance_Monthly",
  feeSummary: "Fee_Summary",
  syncLog: "Sync_Log",
} as const;

export function isSheetsConfigured() {
  return isGoogleOAuthConfigured();
}

export { isSheetsReady };

export async function getSpreadsheetId() {
  const connection = await getSheetsConnection();
  if (!connection?.spreadsheetId) {
    throw new Error("Chưa chọn Google Spreadsheet");
  }
  return connection.spreadsheetId;
}

export async function getSheetsClient() {
  const auth = await getAuthenticatedOAuth2Client();
  return google.sheets({ version: "v4", auth });
}

export async function getSpreadsheetUrl() {
  const connection = await getSheetsConnection();
  if (!connection?.spreadsheetId) return null;
  return getSpreadsheetUrlFromId(connection.spreadsheetId);
}

export async function createSpreadsheet(title: string) {
  const auth = await getAuthenticatedOAuth2Client();
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title },
    },
  });

  const spreadsheetId = response.data.spreadsheetId;
  if (!spreadsheetId) {
    throw new Error("Không thể tạo spreadsheet");
  }

  return spreadsheetId;
}
