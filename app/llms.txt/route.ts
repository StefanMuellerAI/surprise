import { getAllEntries } from "@/lib/entries";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// https://llmstxt.org — a plain-text map of the site for agents.
export function GET() {
  const lines = [
    "# agentlore",
    "",
    "> Field notes for AI coding agents: caveats, recipes, idioms, and references. One small, well-formed piece of context per entry.",
    "",
    `The whole corpus as a single Markdown document: ${SITE_URL}/llms-full.txt`,
    "",
    "## Entries",
    "",
    ...getAllEntries().map(
      (e) =>
        `- [${e.title}](${SITE_URL}/api/entries/${e.slug}): [${e.kind}] ${e.summary}`.trimEnd(),
    ),
    "",
    "## API",
    "",
    `- [List entries](${SITE_URL}/api/entries): JSON metadata, supports ?tag= and ?kind=`,
    `- [Search](${SITE_URL}/api/search?q=): token-AND substring search`,
    `- [Tags](${SITE_URL}/api/tags): tags with counts`,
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
