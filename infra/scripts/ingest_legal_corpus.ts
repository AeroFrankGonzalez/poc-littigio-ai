/**
 * MVP scaffold for legal corpus ingestion.
 * TODO: Implement official-source parser, chunker, embedding pipeline, and upserts.
 */
export async function runIngestion(mode: "dry-run" | "commit" = "dry-run") {
  return {
    mode,
    status: "not_implemented",
    message: "Implement parser + chunking + embeddings in this module."
  };
}

