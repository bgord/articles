# koar

[![Deploy](https://github.com/bgord/koar/actions/workflows/deploy-server.yml/badge.svg)](https://github.com/bgord/koar/actions/workflows/deploy-server.yml)

[![Healthcheck](https://github.com/bgord/koar/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/bgord/koar/actions/workflows/healthcheck.yml)

[Check status](https://bgord.github.io/statuses/history/koar)

## Configuration:

Clone the repository

```
git clone git@github.com:bgord/koar.git --recurse-submodules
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
│   │   ├── handleArticleOpenCommand.ts
│   │   ├── handleArticleReadCommand.ts
│   │   ├── handleArticleRestoreCommand.ts
│   │   ├── handleArticleTitleBlacklistTokenAddCommand.ts
│   │   ├── handleArticleTitleBlacklistTokenRemoveCommand.ts
│   ├── commands
│   │   ├── ARTICLE_ADD_COMMAND.ts
│   │   ├── ARTICLE_DELIVER_COMMAND.ts
│   │   ├── ARTICLE_DISMISS_COMMAND.ts
│   │   ├── ARTICLE_OPEN_COMMAND.ts
│   │   ├── ARTICLE_READ_COMMAND.ts
│   │   ├── ARTICLE_RESTORE_COMMAND.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND.ts
│   ├── events
│   │   ├── ARTICLE_ADDED_EVENT.ts
│   │   ├── ARTICLE_DELIVERED_EVENT.ts
│   │   ├── ARTICLE_DISMISSED_EVENT.ts
│   │   ├── ARTICLE_OPENED_EVENT.ts
│   │   ├── ARTICLE_READ_EVENT.ts
│   │   ├── ARTICLE_RESTORED_EVENT.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT.ts
│   │   ├── ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVED_EVENT.ts
│   ├── invariants
│   │   ├── article-belongs-to-user.ts
│   │   ├── article-exists.ts
│   │   ├── article-is-dismissed.ts
│   │   ├── article-is-unread.ts
│   │   ├── article-ownership-exists.ts
│   │   ├── article-title-blacklist-token-exists.ts
│   │   ├── article-title-blacklist-token-is-unique.ts
│   │   ├── article-title-not-blacklisted.ts
│   │   ├── article-url-is-unique-among-unread.ts
│   │   ├── article-url-is-unique.ts
│   ├── open-host-queries
│   ├── policies
│   │   ├── article-deliverer.ts
│   ├── ports
│   │   ├── article-repository.ts
│   │   └── metatags-scraper.ts
│   ├── queries
│   │   ├── get-article-content.ts
│   │   ├── get-article-ownership.ts
│   │   ├── get-article-title-blacklist-token-count.ts
│   │   ├── get-article-url-for-owner-count.ts
│   │   ├── get-unread-article-count.ts
│   │   ├── list-archived-articles.ts
│   │   ├── list-article-title-blacklist.ts
│   │   └── list-unread-articles.ts
│   ├── services
│   │   ├── article-list-archive-actions.ts
│   │   ├── article-list-unread-actions.ts
│   │   ├── article-title-tokenizer.ts
│   │   ├── article-url-normalizer-all-params.strategy.ts
│   │   ├── article-url-normalizer-marketing-params.strategy.ts
│   │   ├── article-url-normalizer.strategy.ts
│   │   └── reading-time.ts
│   └── value-objects
│       ├── article-archive-cursor.ts
│       ├── article-archive-page-limit.ts
│       ├── article-archive-search.ts
│       ├── article-archive-search.validation.ts
│       ├── article-archive-status.ts
│       ├── article-description.ts
│       ├── article-description.validation.ts
│       ├── article-id.ts
│       ├── article-open-target-options.ts
│       ├── article-open-target.ts
│       ├── article-signals-stream.ts
│       ├── article-source-type.ts
│       ├── article-source.ts
│       ├── article-status.ts
│       ├── article-title-blacklist-stream.ts
│       ├── article-title-token.ts
│       ├── article-title-token.validation.ts
│       ├── article-title.ts
│       ├── article-title.validation.ts
│       ├── article-url-value.ts
│       ├── article-url.ts
│       ├── article-url.validation.ts
├── assessments
│   ├── invariants
│   │   ├── interest-model-has-enough-samples.ts
│   │   └── interest-model-training-schedule.ts
│   ├── job-handlers
│   │   ├── article-interest-predict-job.handler.ts
│   │   └── interest-model-train-job.handler.ts
│   ├── jobs
│   │   ├── ARTICLE_INTEREST_PREDICT_JOB.ts
│   │   └── INTEREST_MODEL_TRAIN_JOB.ts
│   ├── open-host-queries
│   │   └── list-article-interests.ts
│   ├── policies
│   │   ├── article-interest-prediction-scheduler.ts
│   │   └── interest-model-training-scheduler.ts
│   ├── ports
│   │   ├── article-interest-repository.ts
│   │   └── interest-model.ts
│   ├── queries
│   │   ├── list-article-interests.ts
│   │   └── list-interest-training-samples.ts
│   ├── services
│   │   ├── article-interest-text.ts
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
│   │   ├── ACCOUNT_CREATED_EVENT.ts
│   │   ├── ACCOUNT_DELETED_EVENT.ts
│   ├── open-host-queries
│   │   ├── user-contact.ts
│   │   └── user-directory.ts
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
│   │   ├── newspaper-articles-are-distinct.ts
│   │   ├── newspaper-articles-are-not-reserved.ts
│   │   ├── newspaper-delivery-email-is-set.ts
│   │   ├── newspaper-has-readable-articles.ts
│   │   └── newspaper-is-within-reservation-window.ts
│   ├── job-handlers
│   │   └── newspaper-send-job.handler.ts
│   ├── jobs
│   │   └── NEWSPAPER_SEND_JOB.ts
│   ├── ports
│   │   ├── article-content-reader.ts
│   ├── queries
│   │   ├── get-newspaper-to-send.ts
│   │   ├── get-reserved-article-count.ts
│   │   └── list-newspapers.ts
│   ├── services
│   │   ├── newspaper-effective-status.ts
│   │   ├── newspaper-file.ts
│   │   └── newspaper-reservation-window.ts
│   └── value-objects
│       ├── newspaper-article-count.ts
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
│   │   └── weekly-summary-schedule.ts
│   ├── job-handlers
│   │   ├── unread-reminder-compose-job.handler.ts
│   │   └── weekly-summary-compose-job.handler.ts
│   ├── jobs
│   │   ├── UNREAD_REMINDER_COMPOSE_JOB.ts
│   │   └── WEEKLY_SUMMARY_COMPOSE_JOB.ts
│   ├── policies
│   │   ├── unread-reminder-scheduler.ts
│   │   └── weekly-summary-scheduler.ts
│   ├── queries
│   │   ├── get-weekly-summary-status.ts
│   ├── services
│   │   ├── unread-reminder-notification.ts
│   │   ├── weekly-summary-locales.ts
│   │   ├── weekly-summary-notification.ts
│   │   ├── weekly-summary-range.ts
│   │   └── weekly-summary-totals.ts
│   └── value-objects
│       ├── unread-reminder-stream.ts
│       ├── weekly-summary-status.ts
│       └── weekly-summary-stream.ts
├── preferences
│   ├── command-handlers
│   │   ├── handleNewspaperDeliveryEmailSetCommand.ts
│   │   ├── handleRemoveProfileAvatarCommand.ts
│   │   ├── handleUnreadReminderSetCommand.ts
│   │   ├── handleUpdateProfileAvatarCommand.ts
│   │   ├── handleWeeklySummarySetCommand.ts
│   ├── commands
│   │   ├── NEWSPAPER_DELIVERY_EMAIL_SET_COMMAND.ts
│   │   ├── REMOVE_PROFILE_AVATAR_COMMAND.ts
│   │   ├── UNREAD_REMINDER_SET_COMMAND.ts
│   │   ├── UPDATE_PROFILE_AVATAR_COMMAND.ts
│   │   └── WEEKLY_SUMMARY_SET_COMMAND.ts
│   ├── events
│   │   ├── NEWSPAPER_DELIVERY_EMAIL_SET_EVENT.ts
│   │   ├── PROFILE_AVATAR_REMOVED_EVENT.ts
│   │   ├── PROFILE_AVATAR_UPDATED_EVENT.ts
│   │   ├── UNREAD_REMINDER_SET_EVENT.ts
│   │   └── WEEKLY_SUMMARY_SET_EVENT.ts
│   ├── invariants
│   │   ├── newspaper-delivery-email-has-changed.ts
│   │   ├── profile-avatar-constraints.ts
│   │   ├── unread-reminder-has-changed.ts
│   │   └── weekly-summary-has-changed.ts
│   ├── open-host-queries
│   │   ├── newspaper-delivery-email.ts
│   │   ├── unread-reminder.ts
│   │   └── weekly-summary.ts
│   ├── policies
│   │   ├── profile-avatar-eraser.ts
│   │   ├── set-default-unread-reminder.ts
│   │   ├── set-default-user-language.ts
│   │   └── set-default-weekly-summary.ts
│   ├── queries
│   │   ├── get-newspaper-delivery-email.ts
│   │   ├── get-unread-reminder.ts
│   │   ├── get-weekly-summary.ts
│   └── value-objects
│       ├── newspaper-delivery-email.ts
│       ├── newspaper-delivery-email.validation.ts
│       ├── profile-avatar.ts
│       ├── unread-reminder-options.ts
│       ├── unread-reminder.ts
│       ├── weekly-summary-options.ts
│       └── weekly-summary.ts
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
│   │   └── source-crawl-job.handler.ts
│   ├── jobs
│   │   └── SOURCE_CRAWL_JOB.ts
│   ├── policies
│   │   └── source-crawl-scheduler.ts
│   ├── ports
│   │   ├── feed-link-discoverer.ts
│   │   ├── feed-reader.ts
│   │   └── source-repository.ts
│   ├── queries
│   │   ├── get-active-source.ts
│   │   ├── get-source-url-for-owner-count.ts
│   │   ├── get-source.ts
│   │   ├── list-active-source-ids.ts
│   │   └── list-sources.ts
│   ├── services
│   │   ├── feed-format-atom.strategy.ts
│   │   ├── feed-format-rss.strategy.ts
│   │   ├── feed-format.strategy.ts
│   │   ├── source-cadence.ts
│   │   ├── source-crawl-window.ts
│   │   ├── source-quality.ts
│   │   ├── source-url-candidates.ts
│   │   ├── source-url-parts.ts
│   │   └── source-url-resolver.ts
│   └── value-objects
│       ├── feed-item-published-at.ts
│       ├── source-articles-preview-limit.ts
│       ├── source-cadence.ts
│       ├── source-id.ts
│       ├── source-recent-window.ts
│       ├── source-status.ts
│       ├── source-url.ts
│       └── source-url.validation.ts
├── statistics
│   ├── open-host-queries
│   ├── queries
│   │   ├── get-statistics.ts
│   │   ├── get-week-statistics.ts
│   └── services
│       └── statistics-added-per-day-calculator.ts
├── supported-languages.ts
└── system
    └── ports
        └── web-page-fetcher.ts
```

## App:

```
app/
├── http
│   ├── articles
│   │   ├── article-add.ts
│   │   ├── article-dismiss.ts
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
│   │   ├── newspaper-list.ts
│   │   └── newspaper-send.ts
│   ├── preferences
│   │   ├── get-newspaper-delivery-email.ts
│   │   ├── get-profile-avatar.ts
│   │   ├── get-unread-reminder.ts
│   │   ├── get-weekly-summary.ts
│   │   ├── remove-profile-avatar.ts
│   │   ├── update-newspaper-delivery-email.ts
│   │   ├── update-profile-avatar.ts
│   │   ├── update-unread-reminder.ts
│   │   ├── update-user-language.ts
│   │   └── update-weekly-summary.ts
│   ├── sources
│   │   ├── source-add.ts
│   │   ├── source-get.ts
│   │   ├── source-list.ts
│   │   └── source-remove.ts
│   └── statistics
│       └── statistics-get.ts
└── services
    ├── article-add-form.ts
    ├── article-archive-filters-form.ts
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
│   │   ├── article-list-source.ts
│   │   ├── get-article-content.adapter.ts
│   │   ├── get-article-ownership.adapter.ts
│   │   ├── get-article-title-blacklist-token-count.adapter.ts
│   │   ├── get-article-url-for-owner-count.adapter.ts
│   │   ├── get-unread-article-count.adapter.ts
│   │   ├── list-archived-articles.adapter.ts
│   │   ├── list-article-title-blacklist.adapter.ts
│   │   ├── list-unread-articles.adapter.ts
│   │   ├── metatags-scraper-html-rewriter.adapter.ts
│   │   ├── metatags-scraper-noop.adapter.ts
│   │   └── metatags-scraper.adapter.ts
│   ├── assessments
│   │   ├── article-interest-repository.adapter.ts
│   │   ├── interest-model-noop.adapter.ts
│   │   ├── interest-model.adapter.ts
│   │   ├── list-article-interests.adapter.ts
│   │   └── list-interest-training-samples.adapter.ts
│   ├── auth
│   │   ├── user-contact.adapter.ts
│   │   └── user-directory.adapter.ts
│   ├── newspapers
│   │   ├── article-content-reader-noop.adapter.ts
│   │   ├── article-content-reader-readability.adapter.ts
│   │   ├── article-content-reader.adapter.ts
│   │   ├── get-newspaper-to-send.adapter.ts
│   │   ├── get-reserved-article-count.adapter.ts
│   │   └── list-newspapers.adapter.ts
│   ├── notifications
│   │   ├── get-weekly-summary-status.adapter.ts
│   ├── preferences
│   │   ├── get-newspaper-delivery-email.adapter.ts
│   │   ├── get-unread-reminder.adapter.ts
│   │   ├── get-weekly-summary.adapter.ts
│   │   ├── user-language-ohq.adapter.ts
│   │   └── user-language-query.adapter.ts
│   ├── sources
│   │   ├── feed-link-discoverer-html-rewriter.adapter.ts
│   │   ├── feed-link-discoverer-noop.adapter.ts
│   │   ├── feed-link-discoverer.adapter.ts
│   │   ├── feed-reader-fast-xml-parser.adapter.ts
│   │   ├── feed-reader-noop.adapter.ts
│   │   ├── feed-reader.adapter.ts
│   │   ├── get-active-source.adapter.ts
│   │   ├── get-source-url-for-owner-count.adapter.ts
│   │   ├── get-source.adapter.ts
│   │   ├── list-active-source-ids.adapter.ts
│   │   └── list-sources.adapter.ts
│   ├── statistics
│   │   ├── get-statistics.adapter.ts
│   │   ├── get-week-statistics.adapter.ts
│   └── system
│       ├── atomic-file-writer.adapter.ts
│       ├── certificate-inspector.adapter.ts
│       ├── clock.adapter.ts
│       ├── disk-space-checker.adapter.ts
│       ├── file-cleaner.adapter.ts
│       ├── file-inspection.adapter.ts
│       ├── file-reader-json.adapter.ts
│       ├── file-reader-raw.adapter.ts
│       ├── file-renamer.adapter.ts
│       ├── file-writer.adapter.ts
│       ├── hash-file.adapter.ts
│       ├── id-provider.adapter.ts
│       ├── image-info.adapter.ts
│       ├── image-processor.adapter.ts
│       ├── logger.adapter.ts
│       ├── mailer.adapter.ts
│       ├── nonce-provider.adapter.ts
│       ├── remote-file-storage.adapter.ts
│       ├── secure-key-generator.ts
│       ├── sleeper.adapter.ts
│       ├── temporary-file.adapter.ts
│       ├── timekeeper.adapter.ts
│       ├── timeout-cancellable-runner.adapter.ts
│       ├── timeout-runner.adapter.ts
│       ├── tmp
│       │   └── c027e3cd-28d8-4bb6-a3a1-b6f3ca9da563.webp
│       ├── web-page-fetcher-bare.adapter.ts
│       ├── web-page-fetcher-with-size-limit.adapter.ts
│       ├── web-page-fetcher-with-timeout.adapter.ts
│       └── web-page-fetcher.adapter.ts
├── bootstrap.ts
├── config.ts
├── db.ts
├── e2e
│   ├── archive.mobile.spec.ts
│   ├── archive.mutation.spec.ts
│   ├── archive.spec.ts
│   ├── auth.setup.ts
│   ├── errors.spec.ts
│   ├── inbox.mobile.spec.ts
│   ├── inbox.mutation.spec.ts
│   ├── inbox.spec.ts
│   ├── not-found.spec.ts
│   ├── playwright.config.ts
│   ├── profile.mutation.spec.ts
│   ├── profile.spec.ts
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
│   ├── article-title-blacklist.projector.ts
│   ├── articles.projector.ts
│   ├── assessments.projector.ts
│   ├── newspapers.projector.ts
│   ├── preferences.projector.ts
│   ├── profile-avatars.projector.ts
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
