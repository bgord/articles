import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import { ArticleDescriptionMax } from "+articles/value-objects/article-description.validation";
import { ArticleTitleMax } from "+articles/value-objects/article-title.validation";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export class MetatagsScraperHtmlRewriterAdapter implements Articles.Ports.MetatagsScraperPort {
  static readonly TIMEOUT = tools.Duration.Seconds(5);

  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    const response = await this.fetch(url);

    if (!response) return {};
    if (response.status === 404) throw new Error(Articles.Ports.MetatagsScraperError.NotFound);
    if (!response.ok) return {};
    if (!response.headers.get("content-type")?.includes("text/html")) {
      throw new Error(Articles.Ports.MetatagsScraperError.NotHtml);
    }

    const tags = new Map<string, string>();

    await new HTMLRewriter()
      .on('meta[property="og:title"], meta[property="og:description"]', {
        element(element) {
          const property = element.getAttribute("property");
          const content = element.getAttribute("content");

          if (property && content && !tags.has(property)) tags.set(property, content);
        },
      })
      .transform(response)
      .arrayBuffer();

    return {
      title: this.clip(Articles.VO.ArticleTitle, tags.get("og:title"), ArticleTitleMax),
      description: this.clip(
        Articles.VO.ArticleDescription,
        tags.get("og:description"),
        ArticleDescriptionMax,
      ),
    };
  }

  private async fetch(url: Articles.VO.ArticleUrl): Promise<Response | null> {
    try {
      return await this.deps.TimeoutRunner.run(fetch(url.get()), MetatagsScraperHtmlRewriterAdapter.TIMEOUT);
    } catch {
      return null;
    }
  }

  private clip<T>(schema: v.GenericSchema<string, T>, value: string | undefined, max: number): T | undefined {
    if (value === undefined) return undefined;

    const result = v.safeParse(schema, value.trim().slice(0, max));

    return result.success ? result.output : undefined;
  }
}
