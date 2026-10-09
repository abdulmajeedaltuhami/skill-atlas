const sources = ["manus", "cloud", "github", "gitlab", "codeberg"];

console.log(
  JSON.stringify(
    {
      job: "ingest",
      version: "0.1.0",
      mode: "dry-run",
      sources,
      message:
        "Source adapters are staged behind the compliance gate; no external content is fetched in the foundation slice.",
    },
    null,
    2,
  ),
);
