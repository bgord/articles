// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import { languages } from "+languages";
import * as ArticlesCommandHandlers from "+articles/command-handlers";
import * as ArticlesCommands from "+articles/commands";
import * as ArticlesServices from "+articles/services";
import type { BootstrapType } from "+infra/bootstrap";
import * as NewspapersCommandHandlers from "+newspapers/command-handlers";
import * as NewspapersCommands from "+newspapers/commands";
import * as PreferencesCommandHandlers from "+preferences/command-handlers";
import * as PreferencesCommands from "+preferences/commands";
import * as SourcesCommandHandlers from "+sources/command-handlers";
import * as SourcesCommands from "+sources/commands";
import * as SourcesServices from "+sources/services";

export function registerCommandHandlers({ Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Preferences ============================================================
  Tools.CommandBus.on(
    bg.Preferences.Commands.SET_USER_LANGUAGE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetUserLanguageCommand(languages, {
      ...deps,
      UserLanguageQuery: Adapters.Preferences.UserLanguageQuery,
    }),
  );

  Tools.CommandBus.on(
    PreferencesCommands.UPDATE_PROFILE_AVATAR_COMMAND,
    PreferencesCommandHandlers.handleUpdateProfileAvatarCommand(deps),
  );

  Tools.CommandBus.on(
    PreferencesCommands.REMOVE_PROFILE_AVATAR_COMMAND,
    PreferencesCommandHandlers.handleRemoveProfileAvatarCommand(deps),
  );

  Tools.CommandBus.on(
    PreferencesCommands.WEEKLY_SUMMARY_SET_COMMAND,
    PreferencesCommandHandlers.handleWeeklySummarySetCommand({
      ...deps,
      GetWeeklySummaryQuery: Adapters.Preferences.GetWeeklySummaryQuery,
    }),
  );

  Tools.CommandBus.on(
    PreferencesCommands.UNREAD_REMINDER_SET_COMMAND,
    PreferencesCommandHandlers.handleUnreadReminderSetCommand({
      ...deps,
      GetUnreadReminderQuery: Adapters.Preferences.GetUnreadReminderQuery,
    }),
  );

  Tools.CommandBus.on(
    PreferencesCommands.NEWSPAPER_DELIVERY_EMAIL_SET_COMMAND,
    PreferencesCommandHandlers.handleNewspaperDeliveryEmailSetCommand({
      ...deps,
      GetNewspaperDeliveryEmailQuery: Adapters.Preferences.GetNewspaperDeliveryEmailQuery,
    }),
  );

  // Articles ===============================================================
  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_ADD_COMMAND,
    ArticlesCommandHandlers.handleArticleAddCommand({
      ...deps,
      repo: Adapters.Articles.ArticleRepository,
      MetatagsScraper: Adapters.Articles.MetatagsScraper,
      ArticleUrlNormalizer: new ArticlesServices.ArticleUrlNormalizerMarketingParamsStrategy(),
      GetArticleUrlForOwnerCountQuery: Adapters.Articles.GetArticleUrlForOwnerCountQuery,
      ListArticleTitleBlacklistQuery: Adapters.Articles.ListArticleTitleBlacklistQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_OPEN_COMMAND,
    ArticlesCommandHandlers.handleArticleOpenCommand({
      ...deps,
      GetArticleOwnershipQuery: Adapters.Articles.GetArticleOwnershipQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_READ_COMMAND,
    ArticlesCommandHandlers.handleArticleReadCommand({ ...deps, repo: Adapters.Articles.ArticleRepository }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_DISMISS_COMMAND,
    ArticlesCommandHandlers.handleArticleDismissCommand({
      ...deps,
      repo: Adapters.Articles.ArticleRepository,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_RESTORE_COMMAND,
    ArticlesCommandHandlers.handleArticleRestoreCommand({
      ...deps,
      repo: Adapters.Articles.ArticleRepository,
      GetArticleUrlForOwnerCountQuery: Adapters.Articles.GetArticleUrlForOwnerCountQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_DELIVER_COMMAND,
    ArticlesCommandHandlers.handleArticleDeliverCommand({
      ...deps,
      repo: Adapters.Articles.ArticleRepository,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND,
    ArticlesCommandHandlers.handleArticleTitleBlacklistTokenAddCommand({
      ...deps,
      GetArticleTitleBlacklistTokenCountQuery: Adapters.Articles.GetArticleTitleBlacklistTokenCountQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND,
    ArticlesCommandHandlers.handleArticleTitleBlacklistTokenRemoveCommand({
      ...deps,
      GetArticleTitleBlacklistTokenCountQuery: Adapters.Articles.GetArticleTitleBlacklistTokenCountQuery,
    }),
  );

  // Sources ================================================================
  Tools.CommandBus.on(
    SourcesCommands.SOURCE_ADD_COMMAND,
    SourcesCommandHandlers.handleSourceAddCommand({
      ...deps,
      repo: Adapters.Sources.SourceRepository,
      SourceUrlResolver: new SourcesServices.SourceUrlResolver(Adapters.Sources),
      GetSourceUrlForOwnerCountQuery: Adapters.Sources.GetSourceUrlForOwnerCountQuery,
    }),
  );

  Tools.CommandBus.on(
    SourcesCommands.SOURCE_REMOVE_COMMAND,
    SourcesCommandHandlers.handleSourceRemoveCommand({ ...deps, repo: Adapters.Sources.SourceRepository }),
  );

  // Newspapers =============================================================
  Tools.CommandBus.on(
    NewspapersCommands.NEWSPAPER_SEND_COMMAND,
    NewspapersCommandHandlers.handleNewspaperSendCommand({
      ...deps,
      GetArticleOwnershipQuery: Adapters.Articles.GetArticleOwnershipQuery,
      GetReservedArticleCountQuery: Adapters.Newspapers.GetReservedArticleCountQuery,
      NewspaperDeliveryEmailOHQ: Adapters.Preferences.GetNewspaperDeliveryEmailQuery,
    }),
  );
}
