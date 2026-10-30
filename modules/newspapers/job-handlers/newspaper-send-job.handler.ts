import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import { NewspaperFailedEvent } from "../events/NEWSPAPER_FAILED_EVENT";
import { NewspaperSentEvent } from "../events/NEWSPAPER_SENT_EVENT";
import { NewspaperDeliveryEmailIsSet } from "../invariants/newspaper-delivery-email-is-set";
import { NewspaperHasReadableArticles } from "../invariants/newspaper-has-readable-articles";
import { NewspaperIsWithinReservationWindow } from "../invariants/newspaper-is-within-reservation-window";
import { NewspaperComposer } from "../services/newspaper-composer";
import { NewspaperReservationWindow } from "../services/newspaper-reservation-window";
import { NewspaperFailureReasonOptions } from "../value-objects/newspaper-failure-reason-options";
import { NewspaperStream } from "../value-objects/newspaper-stream";

const EXPECTED_FAILURES = [
  {
    invariant: NewspaperIsWithinReservationWindow,
    reason: NewspaperFailureReasonOptions.outside_reservation_window,
  },
  { invariant: NewspaperDeliveryEmailIsSet, reason: NewspaperFailureReasonOptions.missing_delivery_email },
  { invariant: NewspaperHasReadableArticles, reason: NewspaperFailureReasonOptions.no_readable_articles },
];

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
    const composer = new NewspaperComposer(deps);
    const newspaper = await deps.GetNewspaperToSendQuery.execute(job.payload.newspaperId);
    if (!newspaper) return;

    const stream = NewspaperStream.of(job.payload.newspaperId);
    let composition: Newspapers.Services.NewspaperComposition;

    try {
      NewspaperIsWithinReservationWindow.enforce({
        createdAt: tools.Timestamp.fromValueSafe(newspaper.createdAt),
        start: new NewspaperReservationWindow(deps.Clock.now()).start(),
      });

      const { email } = NewspaperDeliveryEmailIsSet.enforce({
        email: await deps.NewspaperDeliveryEmailOHQ.get(newspaper.userId),
      });

      composition = await composer.compose(
        newspaper.articles,
        tools.Timestamp.fromValueSafe(newspaper.createdAt),
      );

      deps.Logger.info({
        message: "Newspaper composed",
        component: "newspapers",
        operation: "newspaper_send_job_handler",
        metadata: {
          ...job.payload,
          articleIds: composition.articleIds,
          skippedArticleIds: composition.skippedArticleIds,
        },
      });

      NewspaperHasReadableArticles.enforce({
        count: tools.Int.nonNegative(composition.articleIds.length),
      });

      await deps.Mailer.send(
        new bg.MailerTemplate(
          { from: config.EMAIL_FROM, to: v.parse(tools.Email, email) },
          {
            subject: v.parse(bg.MailerSubject, composition.file.title),
            html: v.parse(bg.MailerContentHtml, "Sent from Articles."),
          },
          [await composition.file.toAttachment()],
        ),
      );
    } catch (error) {
      const expected = EXPECTED_FAILURES.find((failure) => error instanceof failure.invariant.error);

      if (expected) {
        deps.Logger.info({
          message: `Newspaper send failed: ${expected.invariant.message}`,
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
          {
            newspaperId: job.payload.newspaperId,
            userId: newspaper.userId,
            reason: expected?.reason ?? NewspaperFailureReasonOptions.unspecified,
          },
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
          articleIds: [...composition.articleIds],
          userId: newspaper.userId,
        },
        deps,
      ),
    ]);
  };
