import {
  getSheetsClient,
  getSpreadsheetId,
  SHEET_TABS,
} from "@/lib/sheets/client";
import { gatherSheetData } from "@/lib/sheets/gather-data";

async function ensureSheetTab(title: string) {
  const sheets = await getSheetsClient();
  const spreadsheetId = await getSpreadsheetId();

  const metadata = await sheets.spreadsheets.get({ spreadsheetId });
  const exists = metadata.data.sheets?.some(
    (sheet) => sheet.properties?.title === title,
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title } } }],
      },
    });
  }
}

async function writeSheetTab(title: string, values: string[][]) {
  const sheets = await getSheetsClient();
  const spreadsheetId = await getSpreadsheetId();

  await ensureSheetTab(title);

  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${title}!A:Z`,
  });

  if (values.length === 0) {
    return;
  }

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${title}!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });
}

export type SheetsSyncResult = {
  syncedAt: string;
  tabs: Array<{ name: string; rows: number }>;
};

export async function syncAllSheetsToGoogle(): Promise<SheetsSyncResult> {
  const data = await gatherSheetData();
  const syncedAt = new Date().toISOString();

  const tabs = [
    { name: SHEET_TABS.students, values: data.students },
    { name: SHEET_TABS.classRoster, values: data.classRoster },
    { name: SHEET_TABS.attendanceMonthly, values: data.attendanceMonthly },
    { name: SHEET_TABS.feeSummary, values: data.feeSummary },
    {
      name: SHEET_TABS.syncLog,
      values: [
        ["Synced At (UTC)", "Source"],
        [syncedAt, "english-center-app"],
      ],
    },
  ];

  for (const tab of tabs) {
    await writeSheetTab(tab.name, tab.values);
  }

  return {
    syncedAt,
    tabs: tabs.map((tab) => ({
      name: tab.name,
      rows: Math.max(tab.values.length - 1, 0),
    })),
  };
}
