# articles

[![Deploy](https://github.com/bgord/articles/actions/workflows/deploy-server.yml/badge.svg)](https://github.com/bgord/articles/actions/workflows/deploy-server.yml)

[![Healthcheck](https://github.com/bgord/articles/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/bgord/articles/actions/workflows/healthcheck.yml)

[Check status](https://bgord.github.io/statuses/history/articles)

## Configuration:

Clone the repository

```
git clone git@github.com:bgord/articles.git --recurse-submodules
```

Install packages

```
bun i
```

Create env files

```
cp .env.example .env.local
cp .env.example .env.test
```

Start the app

```
./bgord-scripts/server-start-local.sh
```

Run the tests

```
./bgord-scripts/test.sh
```

Generate production master key

Master key fils hould include 64 hex characters

```
bun run bgord-scripts/secrets-encrypt.ts --master-key /run/master-key.txt --input /project/path/.env.production --output /project/path/infra/secrets.enc
```

## Bounded contexts:

```mermaid
graph LR
  articles --> auth
  articles --> preferences
  assessments --> articles
  assessments --> auth
  newspapers --> articles
  newspapers --> auth
  newspapers --> preferences
  notifications --> articles
  notifications --> auth
  notifications --> newspapers
  notifications --> preferences
  notifications --> statistics
  sources --> articles
  sources --> auth
  statistics --> auth
```

## Domain:

```
modules/
├── articles
│   ├── aggregates
│   │   ├── article.ts
│   ├── command-handlers
│   │   ├── handleArticleAddCommand.ts
│   │   ├── handleArticleDeliverCommand.ts
│   │   ├── handleArticleDismissCommand.ts
│   │   ├── handleArticleFavoriteAddCommand.ts
│   │   ├── handleArticleFavoriteRemoveCommand.ts
│   │   ├── handleArticleHostBlacklistHostAddCommand.ts
│   │   ├── handleArticleHostBlacklistHostRemoveCommand.ts
│   │   ├── handleArticleOpenCommand.ts
│   │   ├── handleArticleReadCommand.ts
│   │   ├── handleArticleRestoreCommand.ts
│   │   ├── handleArticleTitleBlacklistTokenAddCommand.ts
│   │   ├── handleArticleTitleBlacklistTokenRemoveCommand.ts
│   ├── commands
│   │   ├── ARTICLE_ADD_COMMAND.ts
│   │   ├── ARTICLE_DELIVER_COMMAND.ts
│   │   ├── ARTICLE_DISMISS_COMMAND.ts
│   │   ├── ARTICLE_FAVORITE_ADD_COMMAND.ts
│   │   ├── ARTICLE_FAVORITE_REMOVE_COMMAND.ts
│   │   ├── ARTICLE_HOST_BLACKLIST_HOST_ADD_COMMAND.ts
│   │   ├── ARTICLE_HOST_BLACKLIST_HOST_REMOVE_COMMAND.ts
│   │   ├── ARTICLE_OPEN_COMMAND.ts
│   │   ├── ARTICLE_READ_COMMAND.ts
│   │   ├── ARTICLE_RESTORE_COMMAND.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND.ts
│   ├── events
│   │   ├── ARTICLE_ADDED_EVENT.ts
│   │   ├── ARTICLE_DELIVERED_EVENT.ts
│   │   ├── ARTICLE_DISMISSED_EVENT.ts
│   │   ├── ARTICLE_FAVORITE_ADDED_EVENT.ts
│   │   ├── ARTICLE_FAVORITE_REMOVED_EVENT.ts
│   │   ├── ARTICLE_HOST_BLACKLIST_HOST_ADDED_EVENT.ts
│   │   ├── ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT.ts
│   │   ├── ARTICLE_OPENED_EVENT.ts
│   │   ├── ARTICLE_READ_EVENT.ts
│   │   ├── ARTICLE_RESTORED_EVENT.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVED_EVENT.ts
│   ├── invariants
│   │   ├── article-belongs-to-user.ts
│   │   ├── article-exists.ts
│   │   ├── article-facts-exist.ts
│   │   ├── article-host-blacklist-host-exists.ts
│   │   ├── article-host-blacklist-host-is-unique.ts
│   │   ├── article-host-not-blacklisted.ts
│   │   ├── article-is-archived.ts
│   │   ├── article-is-favorite.ts
│   │   ├── article-is-not-favorite.ts
│   │   ├── article-is-restorable.ts
│   │   ├── article-is-unread.ts
│   │   ├── article-resurface-schedule.ts
│   │   ├── article-title-blacklist-token-exists.ts
│   │   ├── article-title-blacklist-token-is-unique.ts
│   │   ├── article-title-not-blacklisted.ts
│   │   ├── article-url-is-unique-among-unread.ts
│   │   ├── article-url-is-unique.ts
│   ├── job-handlers
│   │   ├── article-resurface-job.handler.ts
│   ├── jobs
│   │   ├── ARTICLE_RESURFACE_JOB.ts
│   ├── open-host-queries
│   ├── policies
│   │   ├── article-resurface-scheduler.ts
│   ├── ports
│   │   ├── article-repository.ts
│   │   └── metatags-scraper.ts
│   ├── queries
│   │   ├── get-article-content.ts
│   │   ├── get-article-facts.ts
│   │   ├── get-article-host-blacklist-host-count.ts
│   │   ├── get-article-title-blacklist-token-count.ts
│   │   ├── get-article-url-for-user-count.ts
│   │   ├── get-favorite-article-count.ts
│   │   ├── get-unread-article-count.ts
│   │   ├── list-archived-articles.ts
│   │   ├── list-article-host-blacklist.ts
│   │   ├── list-article-resurface-candidates.ts
│   │   ├── list-article-title-blacklist.ts
│   │   └── list-unread-articles.ts
│   ├── services
│   │   ├── article-add-rejections.ts
│   │   ├── article-archive-search-reveal.ts
│   │   ├── article-list-archive-actions.ts
│   │   ├── article-resurface-selection-oldest.strategy.ts
│   │   ├── article-resurface-selection-random.strategy.ts
│   │   ├── article-resurface-selection.strategy.ts
│   │   ├── article-title-tokenizer.ts
│   │   ├── article-url-normalizer-all-params.strategy.ts
│   │   ├── article-url-normalizer-marketing-params.strategy.ts
│   │   ├── article-url-normalizer.strategy.ts
│   │   └── reading-time.ts
│   └── value-objects
│       ├── article-archive-cursor.ts
│       ├── article-archive-favorite.ts
│       ├── article-archive-page-limit.ts
│       ├── article-archive-search-reveal.ts
│       ├── article-archive-search.ts
│       ├── article-archive-status.ts
│       ├── article-archive-status.validation.ts
│       ├── article-description.ts
│       ├── article-description.validation.ts
│       ├── article-favorite-stream.ts
│       ├── article-host-blacklist-stream.ts
│       ├── article-host.ts
│       ├── article-host.validation.ts
│       ├── article-id.ts
│       ├── article-kind.ts
│       ├── article-open-target-options.ts
│       ├── article-open-target.ts
│       ├── article-resurface-limit.ts
│       ├── article-signals-stream.ts
│       ├── article-source-type.ts
│       ├── article-source.ts
│       ├── article-status.ts
│       ├── article-title-blacklist-stream.ts
│       ├── article-title-token.ts
│       ├── article-title-token.validation.ts
│       ├── article-title.ts
│       ├── article-title.validation.ts
│       ├── article-unread-cursor.ts
│       ├── article-unread-page-limit.ts
│       ├── article-url-value.ts
│       ├── article-url.ts
│       ├── article-url.validation.ts
├── assessments
│   ├── invariants
│   │   ├── interest-model-has-enough-samples.ts
│   │   ├── interest-model-is-accurate.ts
│   │   └── interest-model-training-schedule.ts
│   ├── job-handlers
│   │   ├── article-clickbait-assess-job.handler.ts
│   │   ├── article-interest-predict-job.handler.ts
│   │   └── interest-model-train-job.handler.ts
│   ├── jobs
│   │   ├── ARTICLE_CLICKBAIT_ASSESS_JOB.ts
│   │   ├── ARTICLE_INTEREST_PREDICT_JOB.ts
│   │   └── INTEREST_MODEL_TRAIN_JOB.ts
│   ├── open-host-queries
│   │   ├── article-assessments-reader.ts
│   ├── policies
│   │   ├── article-clickbait-assessment-scheduler.ts
│   │   ├── article-interest-prediction-scheduler.ts
│   │   └── interest-model-training-scheduler.ts
│   ├── ports
│   │   ├── article-clickbait-repository.ts
│   │   ├── article-interest-repository.ts
│   │   ├── clickbait-assessor.ts
│   │   └── interest-model.ts
│   ├── queries
│   │   ├── list-article-clickbaits.ts
│   │   ├── list-article-interests.ts
│   │   └── list-interest-training-articles.ts
│   ├── services
│   │   ├── article-assessment-text.ts
│   │   ├── article-assessments-reader.ts
│   │   ├── article-assessments.ts
│   │   ├── interest-band.ts
│   │   ├── interest-labeler.ts
│   │   └── interest-training-set.ts
│   └── value-objects
│       ├── interest-band.ts
│       ├── interest-label.ts
│       ├── interest-model-version.ts
│       └── probability.ts
├── auth
│   ├── events
│   ├── open-host-queries
│   ├── services
│   │   ├── call-to-action-notification.ts
│   │   ├── email-verification-notification-composer.ts
│   │   └── password-reset-notification-composer.ts
│   └── value-objects
│       ├── admin-user-id.ts
│       ├── password.ts
│       └── user-id.ts
├── languages.ts
├── newspapers
│   ├── aggregates
│   │   └── newspaper.ts
│   ├── command-handlers
│   │   ├── handleNewspaperSendCommand.ts
│   ├── commands
│   │   └── NEWSPAPER_SEND_COMMAND.ts
│   ├── events
│   │   ├── NEWSPAPER_FAILED_EVENT.ts
│   │   ├── NEWSPAPER_SCHEDULED_EVENT.ts
│   │   └── NEWSPAPER_SENT_EVENT.ts
│   ├── invariants
│   │   ├── newspaper-article-count.ts
│   │   ├── newspaper-article-kind-is-supported.ts
│   │   ├── newspaper-articles-are-distinct.ts
│   │   ├── newspaper-articles-are-not-reserved.ts
│   │   ├── newspaper-delivery-email-is-set.ts
│   │   ├── newspaper-exists.ts
│   │   ├── newspaper-has-readable-articles.ts
│   │   ├── newspaper-is-scheduled.ts
│   │   └── newspaper-is-within-reservation-window.ts
│   ├── job-handlers
│   │   └── newspaper-send-job.handler.ts
│   ├── jobs
│   │   └── NEWSPAPER_SEND_JOB.ts
│   ├── policies
│   │   └── newspaper-article-deliverer.ts
│   ├── ports
│   │   ├── article-content-reader.ts
│   │   └── newspaper-repository.ts
│   ├── queries
│   │   ├── get-newspaper-articles.ts
│   │   ├── get-reserved-article-count.ts
│   │   └── newspaper-article.ts
│   ├── services
│   │   ├── newspaper-composer.ts
│   │   ├── newspaper-file.ts
│   │   └── newspaper-reservation-window.ts
│   └── value-objects
│       ├── newspaper-article-count.ts
│       ├── newspaper-failure-reason-options.ts
│       ├── newspaper-failure-reason.ts
│       ├── newspaper-id.ts
│       ├── newspaper-status.ts
│       └── newspaper-stream.ts
├── notifications
│   ├── events
│   │   ├── UNREAD_REMINDER_SENT_EVENT.ts
│   │   ├── WEEKLY_SUMMARY_SENT_EVENT.ts
│   │   └── WEEKLY_SUMMARY_SKIPPED_EVENT.ts
│   ├── invariants
│   │   ├── unread-reminder-schedule.ts
│   │   ├── unread-reminder-threshold.ts
│   │   ├── weekly-summary-has-activity.ts
│   │   └── weekly-summary-schedule.ts
│   ├── job-handlers
│   │   ├── unread-reminder-compose-job.handler.ts
│   │   └── weekly-summary-compose-job.handler.ts
│   ├── jobs
│   │   ├── UNREAD_REMINDER_COMPOSE_JOB.ts
│   │   └── WEEKLY_SUMMARY_COMPOSE_JOB.ts
│   ├── policies
│   │   ├── newspaper-failure-notifier.ts
│   │   ├── unread-reminder-scheduler.ts
│   │   └── weekly-summary-scheduler.ts
│   ├── queries
│   │   ├── get-weekly-summary-status.ts
│   ├── services
│   │   ├── newspaper-failure-notification-composer.ts
│   │   ├── newspaper-failure-notification.ts
│   │   ├── unread-reminder-notification-composer.ts
│   │   ├── unread-reminder-notification.ts
│   │   ├── weekly-summary-locales.ts
│   │   ├── weekly-summary-notification.ts
│   │   ├── weekly-summary-range.ts
│   │   └── weekly-summary-tiles.ts
│   └── value-objects
│       ├── unread-reminder-stream.ts
│       ├── weekly-summary-status.ts
│       └── weekly-summary-stream.ts
├── preferences
│   ├── open-host-queries
│   │   ├── article-resurfacing.ts
│   │   ├── newspaper-delivery-email.ts
│   │   ├── unread-reminder.ts
│   │   └── weekly-summary.ts
│   └── value-objects
│       ├── article-resurfacing-options.ts
│       ├── article-resurfacing.ts
│       ├── article-resurfacing.validation.ts
│       ├── newspaper-delivery-email.ts
│       ├── newspaper-delivery-email.validation.ts
│       ├── preference-definitions.ts
│       ├── unread-reminder-options.ts
│       ├── unread-reminder.ts
│       ├── unread-reminder.validation.ts
│       ├── weekly-summary-options.ts
│       ├── weekly-summary.ts
│       └── weekly-summary.validation.ts
├── sources
│   ├── aggregates
│   │   └── source.ts
│   ├── command-handlers
│   │   ├── handleSourceAddCommand.ts
│   │   ├── handleSourceRemoveCommand.ts
│   ├── commands
│   │   ├── SOURCE_ADD_COMMAND.ts
│   │   └── SOURCE_REMOVE_COMMAND.ts
│   ├── events
│   │   ├── SOURCE_ADDED_EVENT.ts
│   │   └── SOURCE_REMOVED_EVENT.ts
│   ├── invariants
│   │   ├── source-belongs-to-user.ts
│   │   ├── source-exists.ts
│   │   ├── source-is-active.ts
│   │   └── source-url-is-unique.ts
│   ├── job-handlers
│   │   ├── source-crawl-job.handler.ts
│   │   ├── source-feed-probe-job.handler.ts
│   │   └── source-icon-check-job.handler.ts
│   ├── jobs
│   │   ├── SOURCE_CRAWL_JOB.ts
│   │   ├── SOURCE_FEED_PROBE_JOB.ts
│   │   └── SOURCE_ICON_CHECK_JOB.ts
│   ├── open-host-queries
│   │   └── source-rare-reader.ts
│   ├── policies
│   │   ├── source-crawl-scheduler.ts
│   │   ├── source-feed-probe-scheduler.ts
│   │   └── source-icon-check-scheduler.ts
│   ├── ports
│   │   ├── feed-link-discoverer.ts
│   │   ├── feed-reader.ts
│   │   ├── source-crawl-failures.ts
│   │   ├── source-crawl-rejections.ts
│   │   ├── source-feed-probes.ts
│   │   ├── source-feed-titles.ts
│   │   ├── source-icon-link-discoverer.ts
│   │   ├── source-icon-reader.ts
│   │   ├── source-icons.ts
│   │   └── source-repository.ts
│   ├── queries
│   │   ├── get-active-source.ts
│   │   ├── get-source-icon.ts
│   │   ├── get-source-url-for-user-count.ts
│   │   ├── get-source.ts
│   │   ├── list-active-source-ids.ts
│   │   ├── list-source-cadences.ts
│   │   ├── list-source-ids-due-icon-check.ts
│   │   └── list-sources.ts
│   ├── services
│   │   ├── feed-format-atom.strategy.ts
│   │   ├── feed-format-rss.strategy.ts
│   │   ├── feed-format.strategy.ts
│   │   ├── source-add-availability.ts
│   │   ├── source-alarm-clickbait-heavy.ts
│   │   ├── source-alarm-failing.ts
│   │   ├── source-alarm-unkept.ts
│   │   ├── source-alarms.ts
│   │   ├── source-cadence.ts
│   │   ├── source-clickbait.ts
│   │   ├── source-crawl-exclusion-youtube-short.strategy.ts
│   │   ├── source-crawl-exclusion.strategy.ts
│   │   ├── source-crawl-exclusions.ts
│   │   ├── source-crawl-selection-newest.strategy.ts
│   │   ├── source-crawl-selection-window.strategy.ts
│   │   ├── source-crawl-selection.strategy.ts
│   │   ├── source-crawl-selection.ts
│   │   ├── source-crawl-summary.ts
│   │   ├── source-icon-candidates.ts
│   │   ├── source-icon-resolver.ts
│   │   ├── source-quality.ts
│   │   ├── source-rare-reader.ts
│   │   ├── source-stats-window.ts
│   │   ├── source-url-candidates.ts
│   │   ├── source-url-parts.ts
│   │   └── source-url-resolver.ts
│   └── value-objects
│       ├── feed-item-published-at.ts
│       ├── source-alarm-kind.ts
│       ├── source-article-cursor.ts
│       ├── source-article-page-limit.ts
│       ├── source-cadence.ts
│       ├── source-host.ts
│       ├── source-host.validation.ts
│       ├── source-icon-url.ts
│       ├── source-icon.ts
│       ├── source-id.ts
│       ├── source-status.ts
│       ├── source-title.ts
│       ├── source-title.validation.ts
│       ├── source-url.ts
│       └── source-url.validation.ts
├── statistics
│   ├── command-handlers
│   │   ├── handleAppOpenCommand.ts
│   ├── commands
│   │   ├── APP_OPEN_COMMAND.ts
│   ├── events
│   │   ├── APP_OPENED_EVENT.ts
│   ├── open-host-queries
│   ├── queries
│   │   ├── get-statistics.ts
│   │   ├── get-visit-counters.ts
│   │   ├── get-week-statistics.ts
│   ├── services
│   │   ├── statistics-added-per-day-calculator.ts
│   │   └── statistics-visit-detector.ts
│   └── value-objects
│       ├── app-open-stream.ts
│       ├── article-counters.ts
│       └── visit-counters.ts
└── supported-languages.ts
```

## App:

```
app/
├── http
│   ├── articles
│   │   ├── article-add.ts
│   │   ├── article-dismiss.ts
│   │   ├── article-favorite-add.ts
│   │   ├── article-favorite-remove.ts
│   │   ├── article-host-blacklist-host-add.ts
│   │   ├── article-host-blacklist-host-remove.ts
│   │   ├── article-host-blacklist-list.ts
│   │   ├── article-list-archive.ts
│   │   ├── article-list-unread.ts
│   │   ├── article-open.ts
│   │   ├── article-read.ts
│   │   ├── article-restore.ts
│   │   ├── article-title-blacklist-list.ts
│   │   ├── article-title-blacklist-token-add.ts
│   │   ├── article-title-blacklist-token-remove.ts
│   ├── error-handler.ts
│   ├── newspapers
│   │   ├── newspaper-download.ts
│   │   └── newspaper-send.ts
│   ├── sources
│   │   ├── source-add.ts
│   │   ├── source-get.ts
│   │   ├── source-icon-get.ts
│   │   ├── source-list.ts
│   │   └── source-remove.ts
│   └── statistics
│       ├── statistics-app-open.ts
│       └── statistics-get.ts
└── services
    ├── article-add-form.ts
    ├── article-archive-filters-form.ts
    ├── article-cues.ts
    ├── article-host-blacklist-host-add-form.ts
    ├── article-title-blacklist-token-add-form.ts
    ├── newspaper-delivery-email-form.ts
    ├── source-add-form.ts
    └── source-list-filters-form.ts
```

## Infra:

```
infra/
├── adapters
│   ├── articles
│   │   ├── article-list-source.mapper.ts
│   │   ├── article-resurface-selection.strategy.ts
│   │   ├── get-article-content.adapter.ts
│   │   ├── get-article-facts.adapter.ts
│   │   ├── get-article-host-blacklist-host-count.adapter.ts
│   │   ├── get-article-title-blacklist-token-count.adapter.ts
│   │   ├── get-article-url-for-user-count.adapter.ts
│   │   ├── get-favorite-article-count.adapter.ts
│   │   ├── get-unread-article-count.adapter.ts
│   │   ├── list-archived-articles.adapter.ts
│   │   ├── list-article-host-blacklist.adapter.ts
│   │   ├── list-article-resurface-candidates.adapter.ts
│   │   ├── list-article-title-blacklist.adapter.ts
│   │   ├── list-unread-articles.adapter.ts
│   │   ├── metatags-scraper-composite.adapter.ts
│   │   ├── metatags-scraper-linkedom.adapter.ts
│   │   ├── metatags-scraper-noop.adapter.ts
│   │   ├── metatags-scraper-youtube.adapter.ts
│   │   ├── metatags-scraper.adapter.ts
│   │   └── youtube-video-url.ts
│   ├── assessments
│   │   ├── article-clickbait-repository.adapter.ts
│   │   ├── article-interest-repository.adapter.ts
│   │   ├── clickbait-assessor-groq.adapter.ts
│   │   ├── clickbait-assessor-noop.adapter.ts
│   │   ├── clickbait-assessor.adapter.ts
│   │   ├── interest-model-bag-of-words.adapter.ts
│   │   ├── interest-model-noop.adapter.ts
│   │   ├── interest-model.adapter.ts
│   │   ├── list-article-clickbaits.adapter.ts
│   │   ├── list-article-interests.adapter.ts
│   │   └── list-interest-training-articles.adapter.ts
│   ├── auth
│   │   ├── user-contact.adapter.ts
│   │   └── user-directory.adapter.ts
│   ├── newspapers
│   │   ├── article-content-reader-noop.adapter.ts
│   │   ├── article-content-reader-readability.adapter.ts
│   │   ├── article-content-reader.adapter.ts
│   │   ├── get-newspaper-articles.adapter.ts
│   │   ├── get-reserved-article-count.adapter.ts
│   ├── notifications
│   │   ├── get-weekly-summary-status.adapter.ts
│   ├── preferences
│   │   ├── preference-reader.adapter.ts
│   │   ├── preference-writer.adapter.ts
│   │   ├── user-language-ohq.adapter.ts
│   │   └── user-language-query.adapter.ts
│   ├── sources
│   │   ├── feed-link-discoverer-composite.adapter.ts
│   │   ├── feed-link-discoverer-linkedom.adapter.ts
│   │   ├── feed-link-discoverer-noop.adapter.ts
│   │   ├── feed-link-discoverer-youtube.adapter.ts
│   │   ├── feed-link-discoverer.adapter.ts
│   │   ├── feed-reader-fast-xml-parser.adapter.ts
│   │   ├── feed-reader-noop.adapter.ts
│   │   ├── feed-reader.adapter.ts
│   │   ├── get-active-source.adapter.ts
│   │   ├── get-source-icon.adapter.ts
│   │   ├── get-source-url-for-user-count.adapter.ts
│   │   ├── get-source.adapter.ts
│   │   ├── list-active-source-ids.adapter.ts
│   │   ├── list-source-cadences.adapter.ts
│   │   ├── list-source-ids-due-icon-check.adapter.ts
│   │   ├── list-sources.adapter.ts
│   │   ├── source-crawl-failures.adapter.ts
│   │   ├── source-crawl-rejections-in-memory.adapter.ts
│   │   ├── source-crawl-rejections-noop.adapter.ts
│   │   ├── source-crawl-rejections.adapter.ts
│   │   ├── source-feed-probes.adapter.ts
│   │   ├── source-feed-titles.adapter.ts
│   │   ├── source-icon-link-discoverer-linkedom.adapter.ts
│   │   ├── source-icon-link-discoverer-noop.adapter.ts
│   │   ├── source-icon-link-discoverer.adapter.ts
│   │   ├── source-icon-path.ts
│   │   ├── source-icon-reader-http.adapter.ts
│   │   ├── source-icon-reader-noop.adapter.ts
│   │   ├── source-icon-reader.adapter.ts
│   │   ├── source-icons.adapter.ts
│   │   ├── source-list-items.reader.ts
│   │   └── web-page-fetcher-with-conditional-cache.adapter.ts
│   ├── statistics
│   │   ├── get-statistics.adapter.ts
│   │   ├── get-visit-counters.adapter.ts
│   │   ├── get-week-statistics.adapter.ts
│   └── system
│       ├── certificate-inspector.adapter.ts
│       ├── clock.adapter.ts
│       ├── disk-space-checker.adapter.ts
│       ├── file-cleaner.adapter.ts
│       ├── file-inspection.adapter.ts
│       ├── file-reader-json.adapter.ts
│       ├── file-reader-raw.adapter.ts
│       ├── file-renamer.adapter.ts
│       ├── id-provider.adapter.ts
│       ├── logger.adapter.ts
│       ├── mailer.adapter.ts
│       ├── nonce-provider.adapter.ts
│       ├── secure-key-generator.ts
│       ├── sleeper.adapter.ts
│       ├── timekeeper.adapter.ts
│       ├── timeout-cancellable-runner.adapter.ts
│       ├── timeout-runner.adapter.ts
│       ├── tmp
│       │   └── c027e3cd-28d8-4bb6-a3a1-b6f3ca9da563.webp
│       └── web-page-fetcher.adapter.ts
├── bootstrap.ts
├── config.ts
├── db.ts
├── e2e
│   ├── archive-favorite.mutation.spec.ts
│   ├── archive.mobile.spec.ts
│   ├── archive.mutation.spec.ts
│   ├── archive.spec.ts
│   ├── auth.setup.ts
│   ├── errors.spec.ts
│   ├── inbox.mobile.spec.ts
│   ├── inbox.mutation.spec.ts
│   ├── inbox.spec.ts
│   ├── not-found.spec.ts
│   ├── password-recovery.spec.ts
│   ├── playwright.config.ts
│   ├── profile.mutation.spec.ts
│   ├── profile.spec.ts
│   ├── registration.mutation.spec.ts
│   ├── shortcuts.spec.ts
│   ├── source.mobile.spec.ts
│   ├── source.mutation.spec.ts
│   ├── source.spec.ts
│   ├── sources.mutation.spec.ts
│   ├── sources.spec.ts
│   └── test.ts
├── emails
│   ├── components
│   │   ├── button.tsx
│   │   ├── eyebrow.tsx
│   │   ├── heading.tsx
│   │   ├── link.tsx
│   │   ├── logo.tsx
│   │   ├── note.tsx
│   │   ├── paragraph.tsx
│   │   ├── rule.tsx
│   │   ├── shell.tsx
│   │   └── title.tsx
│   ├── render.ts
│   ├── templates
│   │   ├── call-to-action.tsx
│   │   └── weekly-summary.tsx
│   └── theme.ts
├── env.ts
├── projections
│   ├── article-host-blacklist.projector.ts
│   ├── article-title-blacklist.projector.ts
│   ├── articles.projector.ts
│   ├── assessments.projector.ts
│   ├── newspaper-reservations.projector.ts
│   ├── preferences.projector.ts
│   ├── sources.projector.ts
│   ├── statistics.projector.ts
│   └── weekly-summaries.projector.ts
├── register-command-handlers.ts
├── register-cron-tasks.ts
├── register-event-handlers.ts
├── register-projectors.ts
├── schema.ts
├── tools
│   ├── build-info-config.adapter.ts
│   ├── command-bus.ts
│   ├── cron-scheduler.adapter.ts
│   ├── event-bus.ts
│   ├── event-handler.ts
│   ├── event-store.ts
│   ├── event-stream-eraser.ts
│   ├── event-upcaster.ts
│   ├── hash-content.strategy.ts
│   ├── job-queue.adapter.ts
│   ├── prerequisites.ts
│   ├── shield-auth.strategy.ts
│   ├── shield-basic-auth.strategy.ts
│   ├── shield-captcha.strategy.ts
│   ├── shield-rate-limit.strategy.ts
│   ├── shield-security.strategy.ts
│   ├── shield-timeout.strategy.ts
│   └── translations-provider.adapter.ts
└── translations
    ├── en.json
    └── pl.json
```
