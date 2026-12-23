import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import { anotherArticleId, articleId, articleReadingTime, articleStream, articleUrl } from "./articles";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, revision, T0 } from "./shared";

export const newspaperId = v.parse(Newspapers.VO.NewspaperId, "5e7a9c1b-3d2f-4b6e-8a0c-2f4d6b8e0a1c");

export const readingTimeText = "word ".repeat(600);

export const readingTimeTextExact = ` \n${Array.from({ length: 250 }, () => "word").join("\n\t ")}\t `;

export const readingTimeTextShort = "  A short note.  ";

export const readingTimeTextBlank = " \n\t ";

export const readableArticle = {
  title: "Cats & dogs <3",
  html: "<div><p>Autumn comfort.</p></div>",
} satisfies Newspapers.Ports.ReadableArticle;

export const anotherReadableArticle = {
  title: "Short note",
  html: "<div><p>Brief.</p></div>",
} satisfies Newspapers.Ports.ReadableArticle;

const anotherArticleUrl = v.parse(Articles.VO.ArticleUrlValue, "https://example.com/short-note");

const readableArticleReadingTime = tools.Int.positive(3);

export const newspaperFileArticle = {
  content: readableArticle,
  url: articleUrl.get(),
  readingTime: readableArticleReadingTime,
} satisfies Newspapers.Services.NewspaperFileArticle;

export const anotherNewspaperFileArticle = {
  content: anotherReadableArticle,
  url: anotherArticleUrl,
  readingTime: articleReadingTime,
} satisfies Newspapers.Services.NewspaperFileArticle;

export const anotherNewspaperFileArticleWithoutReadingTime = {
  content: anotherReadableArticle,
  url: anotherArticleUrl,
  readingTime: null,
} satisfies Newspapers.Services.NewspaperFileArticle;

export const newspaperFileHtml = [
  "<!doctype html>",
  '<html><head><meta charset="utf-8">',
  "<title>Articles - 2025/01/01 00:00</title>",
  "<style>img { max-width: 100%; height: auto } pre { white-space: pre-wrap }</style>",
  "</head><body>",
  "<header><h1>Articles - 2025/01/01</h1><p>Total reading time: 4 min</p></header>",
  '<nav><h2>Contents</h2><ol><li><a href="#article-1">Cats &amp; dogs &lt;3</a> (3 min)</li>' +
    '<li><a href="#article-2">Short note</a> (1 min)</li></ol></nav>',
  '<article id="article-1" style="page-break-before: always">',
  "<h1>Cats &amp; dogs &lt;3</h1>",
  '<p><a href="https://example.com/autumn-comfort-cat-photos">example.com</a> · 3 min</p>',
  "<div><p>Autumn comfort.</p></div>",
  "</article>",
  '<article id="article-2" style="page-break-before: always">',
  "<h1>Short note</h1>",
  '<p><a href="https://example.com/short-note">example.com</a> · 1 min</p>',
  "<div><p>Brief.</p></div>",
  "</article>",
  "</body></html>",
].join("\n");

export const newspaperFileHtmlWithoutReadingTime = [
  "<!doctype html>",
  '<html><head><meta charset="utf-8">',
  "<title>Articles - 2025/01/01 00:00</title>",
  "<style>img { max-width: 100%; height: auto } pre { white-space: pre-wrap }</style>",
  "</head><body>",
  "<header><h1>Articles - 2025/01/01</h1><p>Total reading time: 3 min</p></header>",
  '<nav><h2>Contents</h2><ol><li><a href="#article-1">Cats &amp; dogs &lt;3</a> (3 min)</li>' +
    '<li><a href="#article-2">Short note</a></li></ol></nav>',
  '<article id="article-1" style="page-break-before: always">',
  "<h1>Cats &amp; dogs &lt;3</h1>",
  '<p><a href="https://example.com/autumn-comfort-cat-photos">example.com</a> · 3 min</p>',
  "<div><p>Autumn comfort.</p></div>",
  "</article>",
  '<article id="article-2" style="page-break-before: always">',
  "<h1>Short note</h1>",
  '<p><a href="https://example.com/short-note">example.com</a></p>',
  "<div><p>Brief.</p></div>",
  "</article>",
  "</body></html>",
].join("\n");

export const newspaperFileHtmlWithoutTotalReadingTime = [
  "<!doctype html>",
  '<html><head><meta charset="utf-8">',
  "<title>Articles - 2025/01/01 00:00</title>",
  "<style>img { max-width: 100%; height: auto } pre { white-space: pre-wrap }</style>",
  "</head><body>",
  "<header><h1>Articles - 2025/01/01</h1></header>",
  '<nav><h2>Contents</h2><ol><li><a href="#article-1">Short note</a></li></ol></nav>',
  '<article id="article-1" style="page-break-before: always">',
  "<h1>Short note</h1>",
  '<p><a href="https://example.com/short-note">example.com</a></p>',
  "<div><p>Brief.</p></div>",
  "</article>",
  "</body></html>",
].join("\n");

export const newspaperFileHtmlPartial = [
  "<!doctype html>",
  '<html><head><meta charset="utf-8">',
  "<title>Articles - 2025/01/01 00:00</title>",
  "<style>img { max-width: 100%; height: auto } pre { white-space: pre-wrap }</style>",
  "</head><body>",
  "<header><h1>Articles - 2025/01/01</h1><p>Total reading time: 3 min</p></header>",
  '<nav><h2>Contents</h2><ol><li><a href="#article-1">Cats &amp; dogs &lt;3</a> (3 min)</li></ol></nav>',
  '<article id="article-1" style="page-break-before: always">',
  "<h1>Cats &amp; dogs &lt;3</h1>",
  '<p><a href="https://example.com/autumn-comfort-cat-photos">example.com</a> · 3 min</p>',
  "<div><p>Autumn comfort.</p></div>",
  "</article>",
  "</body></html>",
].join("\n");

export const newspaperFileFilename = "articles-2025-01-01-0000.html";

export const newspaperComposition = {
  file: new Newspapers.Services.NewspaperFile([newspaperFileArticle, anotherNewspaperFileArticle], T0),
  articleIds: [articleId, anotherArticleId],
  skippedArticleIds: [],
} satisfies Newspapers.Services.NewspaperComposition;

export const newspaperCompositionPartial = {
  file: new Newspapers.Services.NewspaperFile([newspaperFileArticle], T0),
  articleIds: [articleId],
  skippedArticleIds: [anotherArticleId],
} satisfies Newspapers.Services.NewspaperComposition;

export const newspaperCompositionEmpty = {
  file: new Newspapers.Services.NewspaperFile([], T0),
  articleIds: [],
  skippedArticleIds: [articleId, anotherArticleId],
} satisfies Newspapers.Services.NewspaperComposition;

const articlePageSentence =
  "Cats spend most of the autumn looking for the warmest spot in the house, usually the one you wanted. ";

const articlePageParagraph = articlePageSentence.repeat(4);

const articlePageBody = `<nav><a href="/">Home</a><a href="/about">About</a></nav><article><h1>Autumn cats</h1><p>${articlePageParagraph}</p><p>${articlePageParagraph}</p></article><footer>© Example</footer>`;

export const articlePageHtml = `<!doctype html><html><head><title>Autumn cats | Example</title></head><body>${articlePageBody}</body></html>`;

export const articlePageHtmlWithoutTitle = `<!doctype html><html><head></head><body>${articlePageBody.replace("<h1>Autumn cats</h1>", "")}</body></html>`;

export const articlePageHtmlEmpty =
  "<!doctype html><html><head><title>Empty</title></head><body></body></html>";

const articlePageBodyRelativeLinks = `<article><h1>Autumn cats</h1><p>${articlePageParagraph}<img src="/cat.jpg"></p><p>${articlePageParagraph}<a href="more-cats">More</a><a href="#note">1</a></p><p id="note">${articlePageParagraph}</p></article>`;

export const articlePageHtmlRelativeLinks = `<!doctype html><html><head><title>Autumn cats | Example</title></head><body>${articlePageBodyRelativeLinks}</body></html>`;

export const articlePageHtmlRelativeLinksWithBase = `<!doctype html><html><head><title>Autumn cats | Example</title><base href="/gallery/"></head><body>${articlePageBodyRelativeLinks}</body></html>`;

export const articlePageReadable = {
  title: "Autumn cats | Example",
  html: `<DIV class="page" id="readability-page-1"><article><p>${articlePageParagraph}</p><p>${articlePageParagraph}</p></article></DIV>`,
} satisfies Newspapers.Ports.ReadableArticle;

const newspaperStream = Newspapers.VO.NewspaperStream.of(newspaperId);

export const GenericArticleDeliveredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_DELIVERED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleDeliveredEventType;

export const GenericAnotherArticleDeliveredEvent = {
  ...GenericArticleDeliveredEvent,
  stream: v.parse(bg.EventStream, `article_${anotherArticleId}`),
  payload: { articleId: anotherArticleId, requesterId: userId },
} satisfies Articles.Events.ArticleDeliveredEventType;

export const GenericNewspaperSendJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "NEWSPAPER_SEND_JOB",
  revision: revision.value,
  payload: { newspaperId },
} satisfies Newspapers.Jobs.NewspaperSendJobType;

export const newspaperArticles = [
  { articleId, url: articleUrl.get(), readingTime: readableArticleReadingTime },
  { articleId: anotherArticleId, url: anotherArticleUrl, readingTime: articleReadingTime },
] satisfies ReadonlyArray<Newspapers.Queries.NewspaperArticle>;

export const newspaperMailTo = v.parse(tools.Email, "reader@kindle.com");

export const newspaperMailMessage = {
  subject: v.parse(bg.MailerSubject, "Articles - 2025/01/01 00:00"),
  html: v.parse(bg.MailerContentHtml, "Sent from Articles."),
};

export const newspaperMailAttachment = {
  filename: newspaperFileFilename,
  content: Buffer.from(newspaperFileHtml),
  contentType: "text/html",
};

export const GenericNewspaperSentEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: newspaperStream,
  version: 1,
  commit,
  name: "NEWSPAPER_SENT_EVENT",
  payload: { newspaperId, articleIds: [articleId, anotherArticleId], userId },
} satisfies Newspapers.Events.NewspaperSentEventType;

export const GenericNewspaperSentEventPartial = {
  ...GenericNewspaperSentEvent,
  payload: { newspaperId, articleIds: [articleId], userId },
} satisfies Newspapers.Events.NewspaperSentEventType;

export const GenericNewspaperFailedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: newspaperStream,
  version: 2,
  commit,
  name: "NEWSPAPER_FAILED_EVENT",
  payload: { newspaperId, userId, reason: Newspapers.VO.NewspaperFailureReasonOptions.unspecified },
} satisfies Newspapers.Events.NewspaperFailedEventType;

export const GenericNewspaperFailedEventOutsideReservationWindow = {
  ...GenericNewspaperFailedEvent,
  payload: {
    newspaperId,
    userId,
    reason: Newspapers.VO.NewspaperFailureReasonOptions.outside_reservation_window,
  },
} satisfies Newspapers.Events.NewspaperFailedEventType;

export const GenericNewspaperFailedEventMissingDeliveryEmail = {
  ...GenericNewspaperFailedEvent,
  payload: {
    newspaperId,
    userId,
    reason: Newspapers.VO.NewspaperFailureReasonOptions.missing_delivery_email,
  },
} satisfies Newspapers.Events.NewspaperFailedEventType;

export const GenericNewspaperFailedEventNoReadableArticles = {
  ...GenericNewspaperFailedEvent,
  payload: { newspaperId, userId, reason: Newspapers.VO.NewspaperFailureReasonOptions.no_readable_articles },
} satisfies Newspapers.Events.NewspaperFailedEventType;

export const GenericNewspaperFailedEventV1 = {
  ...GenericNewspaperFailedEvent,
  version: 1,
  payload: { newspaperId, userId },
} satisfies bg.GenericEvent;

export const newspaperReservationWindowStart = T0.subtract(tools.Duration.Minutes(10));

export const newspaperArticleIdsAboveMax = [
  "3b0f6a8e-2c71-4d5a-9e14-7f8a1c2d3e4b",
  "4c1a7b9f-3d82-4e6b-8f25-8a9b2d3e4f5c",
  "5d2b8c0a-4e93-4f7c-9a36-9b0c3e4f5a6d",
  "6e3c9d1b-5fa4-4a8d-8b47-0c1d4f5a6b7e",
  "7f4d0e2c-6ab5-4b9e-9c58-1d2e5a6b7c8f",
  "8a5e1f3d-7bc6-4caf-8d69-2e3f6b7c8d9a",
].map((articleId) => v.parse(Articles.VO.ArticleId, articleId));

export const GenericNewspaperScheduledEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: newspaperStream,
  version: 1,
  commit,
  name: "NEWSPAPER_SCHEDULED_EVENT",
  payload: { newspaperId, articleIds: [articleId, anotherArticleId], userId },
} satisfies Newspapers.Events.NewspaperScheduledEventType;

export const GenericNewspaperScheduledEventExpired = {
  ...GenericNewspaperScheduledEvent,
  createdAt: newspaperReservationWindowStart.ms,
} satisfies Newspapers.Events.NewspaperScheduledEventType;

export const articlePageReadableAbsoluteLinks = {
  title: "Autumn cats | Example",
  html: `<DIV class="page" id="readability-page-1"><article><p>${articlePageParagraph}<img src="https://example.com/cat.jpg"></p><p>${articlePageParagraph}<a href="https://example.com/more-cats">More</a><a href="#note">1</a></p><p id="note">${articlePageParagraph}</p></article></DIV>`,
} satisfies Newspapers.Ports.ReadableArticle;

export const articlePageReadableAbsoluteLinksWithBase = {
  title: "Autumn cats | Example",
  html: `<DIV class="page" id="readability-page-1"><article><p>${articlePageParagraph}<img src="https://example.com/cat.jpg"></p><p>${articlePageParagraph}<a href="https://example.com/gallery/more-cats">More</a><a href="https://example.com/gallery/#note">1</a></p><p id="note">${articlePageParagraph}</p></article></DIV>`,
} satisfies Newspapers.Ports.ReadableArticle;
