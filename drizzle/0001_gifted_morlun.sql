CREATE TABLE "google_sheets_connections" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"google_email" text,
	"access_token" text,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"spreadsheet_id" text,
	"connected_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
