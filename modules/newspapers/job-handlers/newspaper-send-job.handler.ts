import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import type * as ArticlesVO from "+articles/value-objects";
import { NewspaperFailedEvent } from "../events/NEWSPAPER_FAILED_EVENT";
import { NewspaperSentEvent } from "../events/NEWSPAPER_SENT_EVENT";
import { NewspaperDeliveryEmailIsSet } from "../invariants/newspaper-delivery-email-is-set";
import { NewspaperHasReadableArticles } from "../invariants/newspaper-has-readable-articles";
import { NewspaperIsNotStalled } from "../invariants/newspaper-is-not-stalled";
import { NewspaperEffectiveStatus } from "../services/newspaper-effective-status";
import { NewspaperFile, type ReadableArticle } from "../services/newspaper-file";
import { NewspaperStatusEnum } from "../value-objects/newspaper-status";
import { NewspaperStream } from "../value-objects/newspaper-stream";

const EXPECTED_FAILURES = [NewspaperIsNotStalled, NewspaperDeliveryEmailIsSet, NewspaperHasReadableArticles];

type Config = { EMAIL_FROM: tools.EmailType };

type Dependencies = {
  EventStore: bg.EventStorePort<
    Newspapers.Events.NewspaperSentEventType | Newspapers.Events.NewspaperFailedEventType
  >;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Logger: bg.LoggerPort;
  Mailer: bg.MailerPort;
  ArticleContentReader: Newspapers.Ports.ArticleContentReaderPort;
  GetNewspaperToSendQuery: Newspapers.Queries.GetNewspaperToSend;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const NewspaperSendJobHandler =
  (config: Config, deps: Dependencies) =>
  async (job: Newspapers.Jobs.NewspaperSendJobType): Promise<void> => {
    const newspaper = await deps.GetNewspaperToSendQuery.execute(job.payload.newspaperId);
    if (!newspaper) return;

    const stream = NewspaperStream.of(job.payload.newspaperId);
    const readable: Array<{ articleId: ArticlesVO.ArticleIdType; content: ReadableArticle }> = [];

    try {
      NewspaperIsNotStalled.enforce({
        status: new NewspaperEffectiveStatus(deps.Clock.now()).of(
          NewspaperStatusEnum.scheduled,
          newspaper.createdAt,
        ),
      });

      const { email } = NewspaperDeliveryEmailIsSet.enforce({
        email: await deps.NewspaperDeliveryEmailOHQ.execute(newspaper.userId),
      });

      for (const article of newspaper.articles) {
        const content = await deps.ArticleContentReader.read(article.url);

        if (!content) {
          deps.Logger.info({
            message: "Newspaper article skipped: not readable",
            component: "newspapers",
            operation: "newspaper_send_job_handler",
            metadata: { ...job.payload, articleId: article.articleId },
          });
          continue;
        }

        readable.push({ articleId: article.articleId, content });
      }

      NewspaperHasReadableArticles.enforce({ count: tools.Int.nonNegative(readable.length) });

      const file = new NewspaperFile(
        readable.map((entry) => entry.content),
        tools.Timestamp.fromValueSafe(newspaper.createdAt),
      );

      await deps.Mailer.send(
        new bg.MailerTemplate(
          { from: config.EMAIL_FROM, to: v.parse(tools.Email, email) },
          {
            subject: v.parse(bg.MailerSubject, file.title),
            html: v.parse(bg.MailerContentHtml, "Sent from raok."),
          },
          [await file.toAttachment()],
        ),
      );
    } catch (error) {
      const expected = EXPECTED_FAILURES.find((invariant) => error instanceof invariant.error);

      if (expected) {
        deps.Logger.info({
          message: `Newspaper send failed: ${expected.message}`,
          component: "newspapers",
          operation: "newspaper_send_job_handler",
          metadata: job.payload,
        });
      } else {
        deps.Logger.error({
          message: "Newspaper send failed",
          component: "newspapers",
          operation: "newspaper_send_job_handler",
          error,
          metadata: job.payload,
        });
      }

      await deps.EventStore.save([
        bg.event(
          NewspaperFailedEvent,
          stream,
          { newspaperId: job.payload.newspaperId, userId: newspaper.userId },
          deps,
        ),
      ]);

      return;
    }

    await deps.EventStore.save([
      bg.event(
        NewspaperSentEvent,
        stream,
        {
          newspaperId: job.payload.newspaperId,
          articleIds: readable.map((entry) => entry.articleId),
          userId: newspaper.userId,
        },
        deps,
      ),
    ]);
  };
