import { NextResponse } from "next/server";
import { LEGAL_BASE, LEGAL_CORPUS_NAME, LEGAL_SNAPSHOT_DATE, PENAL_CODE_MVP_CORPUS } from "../../../../lib/legal/corpus";

export async function GET() {
  return NextResponse.json({
    corpus: LEGAL_CORPUS_NAME,
    legal_base: LEGAL_BASE,
    snapshot_date: LEGAL_SNAPSHOT_DATE,
    source_hint: "SUIN-Juriscol / fuentes oficiales",
    mvp_chunk_count: PENAL_CODE_MVP_CORPUS.length
  });
}
