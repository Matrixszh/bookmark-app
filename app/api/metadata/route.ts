import * as cheerio from "cheerio";
import { z } from "zod";
import { getFaviconUrl, normalizeUrl } from "@/lib/utils";

export const runtime = "nodejs";

const schema = z.object({
  url: z.string().min(1),
});

function pickContent(
  $: cheerio.CheerioAPI,
  selectors: Array<{ selector: string; attr?: string }>,
) {
  for (const item of selectors) {
    const element = $(item.selector).first();
    const value = item.attr ? element.attr(item.attr) : element.text();

    if (value?.trim()) {
      return value.trim();
    }
  }

  return "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ error: "A valid URL is required." }, { status: 400 });
    }

    const normalizedUrl = normalizeUrl(parsed.data.url);
    const response = await fetch(normalizedUrl, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return Response.json(
        { error: "Unable to fetch website metadata." },
        { status: 502 },
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const title =
      pickContent($, [
        { selector: "meta[property='og:title']", attr: "content" },
        { selector: "meta[name='twitter:title']", attr: "content" },
        { selector: "title" },
      ]) || normalizedUrl;
    const description = pickContent($, [
      { selector: "meta[property='og:description']", attr: "content" },
      { selector: "meta[name='description']", attr: "content" },
      { selector: "meta[name='twitter:description']", attr: "content" },
    ]);

    const image = pickContent($, [
      { selector: "meta[property='og:image']", attr: "content" },
      { selector: "meta[name='twitter:image']", attr: "content" },
      { selector: "link[rel='image_src']", attr: "href" },
    ]);
    const favicon =
      pickContent($, [
        { selector: "link[rel='icon']", attr: "href" },
        { selector: "link[rel='shortcut icon']", attr: "href" },
        { selector: "link[rel='apple-touch-icon']", attr: "href" },
      ]) || getFaviconUrl(normalizedUrl);

    const resolvedBase = new URL(normalizedUrl);

    return Response.json({
      title,
      description,
      image: image ? new URL(image, resolvedBase).toString() : "",
      favicon: favicon ? new URL(favicon, resolvedBase).toString() : "",
      url: normalizedUrl,
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to fetch website metadata.",
      },
      { status: 500 },
    );
  }
}
