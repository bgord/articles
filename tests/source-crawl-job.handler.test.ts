import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import * as mocks from "./mocks";

describe("SourceCrawlJobHandler", async () => {
  const di = await bootstrap();
  registerCommandHandlers(di);

  const handler = Sources.JobHandlers.SourceCrawlJobHandler({
    ...di.Adapters.System,
    ...di.Tools,
    FeedReader: di.Adapters.Sources.FeedReader,
    GetActiveSourceQuery: di.Adapters.Sources.GetActiveSourceQuery,
    SourceCrawlFailures: di.Adapters.Sources.SourceCrawlFailures,
    SourceCrawlRejections: di.Adapters.Sources.SourceCrawlRejections,
    SourceFeedTitles: di.Adapters.Sources.SourceFeedTitles,
  });

  test("source not active", async () => {
    using _ = spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute").mockResolvedValue(null);
    using read = spyOn(di.Adapters.Sources.FeedReader, "read");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(read).not.toHaveBeenCalled();
  });

  test("feed unreadable", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockRejectedValue(
        new Error(Sources.Ports.FeedReaderError.Unreadable),
      ),
    );
    const record = spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "record").mockResolvedValue());
    using loggerWarn = spyOn(di.Adapters.System.Logger, "warn");

    await expect(async () =>
      bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob)),
    ).toThrow("source.feed.unreadable");

    expect(record).toHaveBeenCalledWith(mocks.sourceId, "source.feed.unreadable", mocks.correlationId);
    expect(loggerWarn).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl feed failed",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          error: expect.objectContaining({ message: "source.feed.unreadable" }),
        },
      }),
    );
  });

  test("feed unreadable - cause", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockRejectedValue(
        new Error(Sources.Ports.FeedReaderError.Unreadable, {
          cause: new Error("timeout.cancellable.exceeded"),
        }),
      ),
    );
    const record = spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "record").mockResolvedValue());

    await expect(async () =>
      bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob)),
    ).toThrow("source.feed.unreadable");

    expect(record).toHaveBeenCalledWith(mocks.sourceId, "timeout.cancellable.exceeded", mocks.correlationId);
  });

  test("outside window", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSourceCrawled);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItemTooOld, mocks.sourceCrawlItemTomorrow, mocks.sourceCrawlItemUndated],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    using record = spyOn(di.Adapters.Sources.SourceFeedTitles, "record");
    using emit = spyOn(di.Tools.CommandBus, "emit");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(record).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 3,
          selected: 0,
          added: 0,
          rejected: {},
          failed: 0,
        },
      }),
    );
  });

  test("excluded item", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemYoutubeShort] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    using emit = spyOn(di.Tools.CommandBus, "emit");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(emit).not.toHaveBeenCalled();
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 1,
          selected: 0,
          added: 0,
          rejected: {},
          failed: 0,
        },
      }),
    );
  });

  test("invalid item url", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemInvalidUrl] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    using emit = spyOn(di.Tools.CommandBus, "emit");
    using loggerDebug = spyOn(di.Adapters.System.Logger, "debug");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(emit).not.toHaveBeenCalled();
    expect(loggerDebug).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl item skipped: invalid url",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: mocks.sourceId, url: mocks.sourceCrawlItemInvalidUrl.url },
      }),
    );
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 1,
          selected: 1,
          added: 0,
          rejected: { "article.url.invalid": 1 },
          failed: 0,
        },
      }),
    );
  });

  test("previously rejected", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    using get = spyOn(di.Adapters.Sources.SourceCrawlRejections, "get").mockResolvedValue(
      "article.url.is.unique",
    );
    using emit = spyOn(di.Tools.CommandBus, "emit");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(get).toHaveBeenCalledWith(mocks.sourceId, mocks.sourceCrawlItem.url);
    expect(emit).not.toHaveBeenCalled();
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 1,
          selected: 1,
          added: 0,
          rejected: { "article.url.is.unique": 1 },
          failed: 0,
        },
      }),
    );
  });

  test("ArticleUrlIsUnique", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    const count = spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(1),
      ),
    );
    using scrape = spyOn(di.Adapters.Articles.MetatagsScraper, "scrape");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using add = spyOn(di.Adapters.Sources.SourceCrawlRejections, "add");
    using loggerDebug = spyOn(di.Adapters.System.Logger, "debug");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(count).toHaveBeenCalledWith(mocks.userId, mocks.articleUrl.equivalents(), undefined);
    expect(scrape).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
    expect(add).toHaveBeenCalledWith(mocks.sourceId, mocks.sourceCrawlItem.url, "article.url.is.unique");
    expect(loggerDebug).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl item skipped: article.url.is.unique",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: mocks.sourceId, url: mocks.sourceCrawlItem.url },
      }),
    );
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 1,
          selected: 1,
          added: 0,
          rejected: { "article.url.is.unique": 1 },
          failed: 0,
        },
      }),
    );
  });

  test("ArticleHostNotBlacklisted", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistMatchingResponse,
      ),
    );
    using scrape = spyOn(di.Adapters.Articles.MetatagsScraper, "scrape");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using add = spyOn(di.Adapters.Sources.SourceCrawlRejections, "add");
    using loggerDebug = spyOn(di.Adapters.System.Logger, "debug");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(scrape).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
    expect(add).toHaveBeenCalledWith(
      mocks.sourceId,
      mocks.sourceCrawlItem.url,
      "article.host.not.blacklisted",
    );
    expect(loggerDebug).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl item skipped: article.host.not.blacklisted",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: mocks.sourceId, url: mocks.sourceCrawlItem.url },
      }),
    );
  });

  test("ArticleTitleNotBlacklisted", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistMatchingResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using add = spyOn(di.Adapters.Sources.SourceCrawlRejections, "add");
    using loggerDebug = spyOn(di.Adapters.System.Logger, "debug");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).not.toHaveBeenCalled();
    expect(add).toHaveBeenCalledWith(
      mocks.sourceId,
      mocks.sourceCrawlItem.url,
      "article.title.not.blacklisted",
    );
    expect(loggerDebug).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl item skipped: article.title.not.blacklisted",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: mocks.sourceId, url: mocks.sourceCrawlItem.url },
      }),
    );
  });

  test("ArticleTitleNotBlacklisted - feed item title", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItemTitled],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistMatchingResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using add = spyOn(di.Adapters.Sources.SourceCrawlRejections, "add");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).not.toHaveBeenCalled();
    expect(add).toHaveBeenCalledWith(
      mocks.sourceId,
      mocks.sourceCrawlItemTitled.url,
      "article.title.not.blacklisted",
    );
  });

  test("unexpected rejection - next item", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem, mocks.sourceCrawlItemAnother],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    const scrape = spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockRejectedValue(new Error("network")),
    );
    using add = spyOn(di.Adapters.Sources.SourceCrawlRejections, "add");
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(scrape).toHaveBeenCalledTimes(2);
    expect(add).not.toHaveBeenCalled();
    expect(loggerError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl item failed",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: mocks.sourceId, url: mocks.sourceCrawlItem.url },
      }),
    );
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 2,
          selected: 2,
          added: 0,
          rejected: {},
          failed: 2,
        },
      }),
    );
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSourceCrawled);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItem, mocks.sourceCrawlItemTooOld],
      }),
    );
    const clear = spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear").mockResolvedValue());
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(clear).toHaveBeenCalledWith(mocks.sourceId);
    expect(eventStoreSave).toHaveBeenCalledTimes(1);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedFromRssEvent]);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 2,
          selected: 1,
          added: 1,
          rejected: {},
          failed: 0,
        },
      }),
    );
  });

  test("happy path - first crawl", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        items: [mocks.sourceCrawlItemTooOld],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear").mockResolvedValue());
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).toHaveBeenCalledTimes(1);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Source crawl summary",
        correlationId: mocks.correlationId,
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: {
          sourceId: mocks.sourceId,
          url: mocks.activeSource.url,
          fetched: 1,
          selected: 1,
          added: 1,
          rejected: {},
          failed: 0,
        },
      }),
    );
  });

  test("happy path - title", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({
        title: mocks.sourceFeedTitle,
        items: [],
      }),
    );
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    const record = spies.use(spyOn(di.Adapters.Sources.SourceFeedTitles, "record").mockResolvedValue());

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(record).toHaveBeenCalledWith(mocks.sourceId, mocks.sourceFeedTitle);
  });

  test("happy path - invalid comments url", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemInvalidCommentsUrl] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedFromRssWithoutCommentsEvent]);
  });

  test("happy path - comments url protocol", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemDataCommentsUrl] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedFromRssWithoutCommentsEvent]);
  });

  test("happy path - feed item title", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemTitled] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedFromRssWithFeedTitleEvent]);
  });

  test("happy path - feed item title over the limit", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [{ ...mocks.sourceCrawlItemTitled, title: "a".repeat(300) }] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    const emit = spies.use(spyOn(di.Tools.CommandBus, "emit")).mockResolvedValue();

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(emit).toHaveBeenCalledWith(
      expect.objectContaining({ payload: expect.objectContaining({ title: "a".repeat(256) }) }),
    );
  });

  test("happy path - invalid feed item title", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockResolvedValue({ items: [mocks.sourceCrawlItemInvalidTitle] });
    spies.use(spyOn(di.Adapters.Sources.SourceCrawlFailures, "clear")).mockResolvedValue();
    spies.use(
      spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(0),
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleHostBlacklistResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.MetatagsScraper, "scrape").mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        readingTime: mocks.articleReadingTime,
        kind: Articles.VO.ArticleKindEnum.article,
      }),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute").mockResolvedValue(
        mocks.articleTitleBlacklistResponse,
      ),
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericSourceCrawlJob));

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedFromRssEvent]);
  });
});
