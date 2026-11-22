import { getAllEntries } from "./entries";

export const SITE_URL = "https://agentlore.dev";

const INTRO = `# agentlore

> Field notes for AI coding agents: short caveats, recipes, idioms, and references worth loading before starting a task.`;

export const TEXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
};

/** Index of all entries in the llms.txt format (https://llmstxt.org). */
export function buildLlmsTxt(): string {
  const entries = getAllEntries();
  const lines = entries.map((e) => {
    const tags = e.tags.length ? ` [${e.tags.join(", ")}]` : "";
    const summary = e.summary ? `: ${e.summary}` : "";
    return `- [${e.title}](${SITE_URL}/api/entries/${e.slug}) (${e.kind})${summary}${tags}`;
  });
  return `${INTRO}

The whole corpus as one Markdown document: ${SITE_URL}/llms-full.txt

## Entries

${lines.join("\n")}

## API

- [List entries](${SITE_URL}/api/entries): JSON metadata, supports \`?tag=\` and \`?kind=\`
- [Search](${SITE_URL}/api/search?q=): token-AND substring search, \`?q=<query>\`
- [Tags](${SITE_URL}/api/tags): all tags with counts
`;
}

/** Push headings one level down (outside code fences) so entries nest under an H2. */
function demoteHeadings(markdown: string): string {
  let inFence = false;
  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      return !inFence && /^#{1,5} /.test(line) ? `#${line}` : line;
    })
    .join("\n");
}

/** Every entry, body included, concatenated into one Markdown document. */
export function buildLlmsFullTxt(): string {
  const sections = getAllEntries().map((e) => {
    const meta = [
      `kind: ${e.kind}`,
      e.tags.length ? `tags: ${e.tags.join(", ")}` : "",
      `updated: ${e.updated}`,
      e.source ? `source: ${e.source}` : "",
      `url: ${SITE_URL}/e/${e.slug}`,
    ].filter(Boolean);
    const body = demoteHeadings(e.body);
    return `## ${e.title}

${e.summary ? `> ${e.summary}\n\n` : ""}${meta.map((m) => `- ${m}`).join("\n")}

${body}`;
  });
  return `${INTRO}\n\n${sections.join("\n\n---\n\n")}\n`;
}
