import { NextRequest, NextResponse } from "next/server";
import { seedMvpLegalCorpus } from "../../../../lib/ingest/seed-corpus";

type IngestRequest = {
  mode?: "dry-run" | "commit";
};

export async function POST(req: NextRequest) {
  const adminHeader = req.headers.get("x-ingest-admin-key");
  if (!process.env.INGEST_ADMIN_KEY || adminHeader !== process.env.INGEST_ADMIN_KEY) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as IngestRequest;
  const mode = body.mode || "dry-run";
  const result = await seedMvpLegalCorpus(mode);

  return NextResponse.json({ status: "ok", ...result });
}
