import { getAllEntries } from "@/lib/entries";

export const dynamic = "force-static";

const SITE = "https://agentlore.dev";

// https://llmstxt.org — a plain-Markdown index so an agent can discover the
// whole corpus in one fetch and then load only the entries it needs.
export function GET() {
  const entries = getAllEntries();
  const lines = [
    "# agentlore",
    "",
    "> Field notes for AI coding agents: caveats, recipes, idioms, and references. Each link below is one entry as raw Markdown.",
    "",
    "## Entries",
    "",
    ...entries.map((e) => {
      const tags = e.tags.length ? ` [${e.tags.join(", ")}]` : "";
      const summary = e.summary ? `: ${e.summary}` : "";
      return `- [${e.title}](${SITE}/e/${e.slug}/md) (${e.kind}, updated ${e.updated})${tags}${summary}`;
    }),
    "",
    "## API",
    "",
    `- [Search](${SITE}/api/search?q=): \`GET /api/search?q=<query>\`, token-AND match over title, summary, tags, body`,
    `- [All entries as JSON](${SITE}/api/entries): supports \`?tag=\` and \`?kind=\``,
    `- [Tags](${SITE}/api/tags): tags with usage counts`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
