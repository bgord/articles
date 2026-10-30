// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import * as Preferences from "+preferences";
import * as Sources from "+sources";
import { ArticleArchiveCursorError } from "+app/services/article-archive-cursor";
import { ArticleUnreadCursorError } from "+app/services/article-unread-cursor";
import { NewspaperCursorError } from "+app/services/newspaper-cursor";
import { SourceArticleCursorError } from "+app/services/source-article-cursor";

type Dependencies = { Logger: bg.LoggerPort };

const messages = new bg.ErrorClassifierMessageMapStrategy({
  [bg.Preferences.CommandHandlers.HandleSetUserLanguageCommandError.Missing]: {
    message: "unsupported.language",
    status: 400,
  },
  [Articles.Ports.MetatagsScraperError.NotFound]: { message: "article.not.found", status: 400 },
  [Articles.Ports.MetatagsScraperError.NotHtml]: { message: "article.not.html", status: 400 },
  [Sources.Services.SourceUrlResolverError.Unresolvable]: { message: "source.url.unresolvable", status: 400 },
  [tools.RevisionError.Mismatch]: { message: "revision.mismatch", status: 412 },
  [tools.RevisionError.Missing]: { message: "revision.missing", status: 428 },
});

const http = new bg.ErrorClassifierHttpExceptionHonoStrategy([bg.HttpExceptionErrors]);

const validation = new bg.ErrorClassifierValidationStrategy([
  ArticleArchiveCursorError,
  Articles.VO.ArticleArchiveFavoriteError,
  Articles.VO.ArticleArchiveSearchError,
  Articles.VO.ArticleArchiveStatusError,
  Articles.VO.ArticleHostError,
  Articles.VO.ArticleOpenTargetError,
  Articles.VO.ArticleTitleTokenError,
  ArticleUnreadCursorError,
  Articles.VO.ArticleUrlValueError,
  NewspaperCursorError,
  Preferences.VO.NewspaperDeliveryEmailError,
  Preferences.VO.UnreadReminderError,
  Preferences.VO.WeeklySummaryError,
  SourceArticleCursorError,
  Sources.VO.SourceUrlError,
  bg.HashValueError,
  bg.UUIDError,
  tools.DayIsoIdError,
  tools.ExtensionError,
  tools.HeightMillimetersError,
  tools.IntegerNonNegativeError,
  tools.IntegerPositiveError,
  tools.LanguageError,
  tools.ObjectKeyError,
  tools.TimestampValueError,
  tools.WeightGramsError,
]);

const invariants = new bg.ErrorClassifierInvariantStrategy([
  Articles.Invariants,
  Sources.Invariants,
  Newspapers.Invariants,
  bg.Preferences.Invariants,
]);

export class ErrorHandler {
  static handle: (deps: Dependencies) => hono.ErrorHandler = (deps) =>
    new bg.ErrorHonoHandler(
      [
        messages,
        http,
        // Stryker disable next-line StringLiteral
        new bg.ErrorClassifierWithLoggerStrategy({ operation: "validation" }, { inner: validation, ...deps }),
        new bg.ErrorClassifierWithLoggerStrategy(
          // Stryker disable next-line StringLiteral
          { operation: "domain_error" },
          { inner: invariants, ...deps },
        ),
      ],
      deps,
    ).handle();
}
