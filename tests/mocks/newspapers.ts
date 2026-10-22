import * as v from "valibot";
import * as Newspapers from "+newspapers";

export const newspaperId = v.parse(Newspapers.VO.NewspaperId, "5e7a9c1b-3d2f-4b6e-8a0c-2f4d6b8e0a1c");

export const readingTimeText = "word ".repeat(600);

export const readingTimeTextExact = Array.from({ length: 250 }, () => "word").join("\n\t ");

export const readingTimeTextShort = "  A short note.  ";

export const readingTimeTextBlank = " \n\t ";

export const readableArticle = {
  title: "Cats & dogs <3",
  html: "<div><p>Autumn comfort.</p></div>",
  text: readingTimeText,
} satisfies Newspapers.Services.ReadableArticle;

export const anotherReadableArticle = {
  title: "Short note",
  html: "<div><p>Brief.</p></div>",
  text: "Brief.",
} satisfies Newspapers.Services.ReadableArticle;

export const newspaperFileHtml = [
  "<!doctype html>",
  '<html><head><meta charset="utf-8">',
  "<title>raok · 2025/01/01 00:00</title>",
  "</head><body>",
  "<p>Total reading time: 4 min</p>",
  '<h1>Contents</h1><ul><li><a href="#article-1">Cats &amp; dogs &lt;3 (3 min)</a></li>' +
    '<li><a href="#article-2">Short note (1 min)</a></li></ul>',
  '<h2 id="article-1" style="page-break-before: always">Cats &amp; dogs &lt;3 (3 min)</h2>' +
    "<div><p>Autumn comfort.</p></div>" +
    '<h2 id="article-2" style="page-break-before: always">Short note (1 min)</h2>' +
    "<div><p>Brief.</p></div>",
  "</body></html>",
].join("\n");

export const newspaperFileFilename = "raok-2025-01-01-0000.html";

const articlePageSentence =
  "Cats spend most of the autumn looking for the warmest spot in the house, usually the one you wanted. ";

const articlePageParagraph = articlePageSentence.repeat(4);

const articlePageBody = `<nav><a href="/">Home</a><a href="/about">About</a></nav><article><h1>Autumn cats</h1><p>${articlePageParagraph}</p><p>${articlePageParagraph}</p></article><footer>© Example</footer>`;

export const articlePageHtml = `<!doctype html><html><head><title>Autumn cats | Example</title></head><body>${articlePageBody}</body></html>`;

export const articlePageHtmlWithoutTitle = `<!doctype html><html><head></head><body>${articlePageBody.replace("<h1>Autumn cats</h1>", "")}</body></html>`;

export const articlePageHtmlEmpty =
  "<!doctype html><html><head><title>Empty</title></head><body></body></html>";

export const articlePageReadable = {
  title: "Autumn cats | Example",
  html: `<DIV class="page" id="readability-page-1"><article><p>${articlePageParagraph}</p><p>${articlePageParagraph}</p></article></DIV>`,
  text: articlePageParagraph.repeat(2),
} satisfies Newspapers.Services.ReadableArticle;
