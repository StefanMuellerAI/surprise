import { getAllEntries, getEntry } from "@/lib/entries";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllEntries().map((e) => ({ slug: e.slug }));
}

// One entry as raw Markdown — no JSON envelope, no HTML to strip.
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  const entry = getEntry(slug);
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  };
  if (!entry) {
    return new Response(`Not found: ${slug}\n`, { status: 404, headers });
  }
  const meta = [
    `kind: ${entry.kind}`,
    entry.tags.length ? `tags: ${entry.tags.join(", ")}` : "",
    `updated: ${entry.updated}`,
    entry.source ? `source: ${entry.source}` : "",
    entry.related.length ? `related: ${entry.related.join(", ")}` : "",
  ].filter(Boolean);
  const text = [
    `# ${entry.title}`,
    "",
    entry.summary ? `> ${entry.summary}` : "",
    entry.summary ? "" : null,
    ...meta.map((m) => `- ${m}`),
    "",
    entry.body,
    "",
  ]
    .filter((l) => l !== null)
    .join("\n");
  return new Response(text, {
    headers: {
      ...headers,
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
