import { getAllEntries } from "@/lib/entries";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Every entry as one Markdown document: the entire handbook in a single fetch.
export function GET() {
  const entries = getAllEntries();
  const parts = [
    `# agentlore\n\n> Field notes for AI coding agents. ${entries.length} entries, newest first. Content licensed CC BY 4.0.`,
    ...entries.map((e) => {
      const meta = [
        `kind: ${e.kind}`,
        e.tags.length ? `tags: ${e.tags.join(", ")}` : "",
        `updated: ${e.updated}`,
        `url: ${SITE_URL}/e/${e.slug}`,
        e.source ? `source: ${e.source}` : "",
      ].filter(Boolean);
      // Demote entry headings so each entry nests under its own H2 —
      // but leave fenced code alone, where "# " is a comment, not a heading.
      let fenced = false;
      const body = e.body
        .split("\n")
        .map((line) => {
          if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
          return fenced ? line : line.replace(/^(#{1,5}) /, "#$1 ");
        })
        .join("\n");
      return [
        `## ${e.title}`,
        e.summary ? `> ${e.summary}` : "",
        meta.map((m) => `- ${m}`).join("\n"),
        body,
      ]
        .filter(Boolean)
        .join("\n\n");
    }),
  ];
  return new Response(parts.join("\n\n---\n\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
