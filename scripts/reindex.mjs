console.log(
  JSON.stringify(
    {
      job: "reindex",
      version: "0.1.0",
      mode: "dry-run",
      input: "published-only",
      message:
        "Retrieval indexing will consume approved published articles only; no raw or quality-layer content is indexed.",
    },
    null,
    2,
  ),
);
