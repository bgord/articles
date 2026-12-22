import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { desc, eq } from "drizzle-orm";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import { ArticleContentReaderReadabilityAdapter } from "+infra/adapters/newspapers/article-content-reader-readability.adapter";
import { createWebPageFetcher } from "+infra/adapters/system/web-page-fetcher.adapter";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

const DOWNLOAD_PATH = "tmp/newspaper-preview.html";
const KINDLE_PATH = "tmp/newspaper-preview-kindle.html";

const Clock = new bg.ClockSystemAdapter();
const IdProvider = new bg.IdProviderCryptoAdapter();

const composer = new Newspapers.Services.NewspaperComposer({
  ArticleContentReader: new ArticleContentReaderReadabilityAdapter({
    WebPageFetcher: createWebPageFetcher(
      { max: tools.Size.fromMB(5) },
      { TimeoutCancellableRunner: new bg.TimeoutCancellableRunnerBare() },
    ),
  }),
});

async function getArticles(
  urls: ReadonlyArray<string>,
): Promise<ReadonlyArray<Newspapers.Queries.NewspaperArticle>> {
  if (urls.length > 0) {
    return urls.map((url) => ({
      articleId: v.parse(Articles.VO.ArticleId, IdProvider.generate()),
      url: v.parse(Articles.VO.ArticleUrlValue, url),
      readingTime: null,
    }));
  }

  return db
    .select({
      articleId: Schema.articles.id,
      url: Schema.articles.url,
      readingTime: Schema.articles.readingTime,
    })
    .from(Schema.articles)
    .where(eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.delivered))
    .orderBy(desc(Schema.articles.createdAt))
    .limit(Newspapers.VO.NewspaperArticleCountMax);
}

// Approximates a 6" Kindle: grayscale, serif, one screen per page, forced page breaks respected.
const kindle = (html: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Newspaper preview - Kindle</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 12px; background: #ddd; font: 14px system-ui; }
  iframe { width: 536px; height: 724px; border: 28px solid #222; border-bottom-width: 56px; border-radius: 16px; background: #f4f4f0; filter: grayscale(1); }
</style>
</head>
<body>
<iframe sandbox="allow-same-origin" srcdoc="${Bun.escapeHTML(html)}" title="Newspaper"></iframe>
<nav><button id="previous" type="button">Previous</button> <output id="page"></output> <button id="next" type="button">Next</button></nav>
<script>
  const frame = document.querySelector("iframe");
  const margin = 36;
  let page = 0;

  const root = () => frame.contentDocument.documentElement;
  const count = () => Math.max(1, Math.round(root().scrollWidth / frame.clientWidth));

  function turn(to) {
    page = Math.min(Math.max(to, 0), count() - 1);
    root().scrollLeft = page * frame.clientWidth;
    document.querySelector("#page").textContent = page + 1 + " / " + count();
  }

  frame.addEventListener("load", () => {
    const inner = frame.contentDocument;
    const style = inner.createElement("style");
    style.textContent =
      "html { overflow: hidden; height: 100%; }" +
      "body { box-sizing: border-box; height: 100%; margin: 0; padding: " + margin + "px; columns: " + (frame.clientWidth - 2 * margin) + "px; column-gap: " + 2 * margin + "px; column-fill: auto; font: 19px/1.45 Bookerly, Georgia, serif; overflow-wrap: break-word; }" +
      "img, svg, video { max-width: 100%; max-height: 90vh; height: auto; }" +
      "pre { white-space: pre-wrap; }";
    inner.head.prepend(style);

    for (const element of inner.body.querySelectorAll("*")) {
      const { breakBefore } = frame.contentWindow.getComputedStyle(element);
      if (breakBefore === "page" || breakBefore === "always") element.style.breakBefore = "column";
    }

    inner.addEventListener("scroll", () => turn(Math.floor(root().scrollLeft / frame.clientWidth)));
    turn(0);
  });

  document.querySelector("#previous").addEventListener("click", () => turn(page - 1));
  document.querySelector("#next").addEventListener("click", () => turn(page + 1));
  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") turn(page - 1);
    if (event.key === "ArrowRight") turn(page + 1);
  });
</script>
</body>
</html>
`;

void (async function main() {
  const articles = await getArticles(process.argv.slice(2));
  const composition = await composer.compose(articles, Clock.now());

  for (const article of articles) {
    if (composition.skippedArticleIds.includes(article.articleId)) console.log(`Skipped: ${article.url}`);
  }

  if (composition.articleIds.length === 0) {
    console.log("No readable articles. Usage: bun run scripts/newspaper-preview.ts [url...]");
    process.exit(1);
  }

  const html = await new Response(await composition.file.create()).text();

  await Bun.write(DOWNLOAD_PATH, html);
  await Bun.write(KINDLE_PATH, kindle(html));

  console.log(DOWNLOAD_PATH);
  console.log(KINDLE_PATH);

  Bun.spawn(["open", DOWNLOAD_PATH, KINDLE_PATH]);
})();
