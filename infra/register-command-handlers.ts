// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import * as ArticlesCommandHandlers from "+articles/command-handlers";
import * as ArticlesCommands from "+articles/commands";
import * as ArticlesServices from "+articles/services";
import type { BootstrapType } from "+infra/bootstrap";
import * as NewspapersCommandHandlers from "+newspapers/command-handlers";
import * as NewspapersCommands from "+newspapers/commands";
import * as SourcesCommandHandlers from "+sources/command-handlers";
import * as SourcesCommands from "+sources/commands";
import * as SourcesServices from "+sources/services";
import * as StatisticsCommandHandlers from "+statistics/command-handlers";
import * as StatisticsCommands from "+statistics/commands";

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
    bg.Preferences.Commands.SET_PREFERENCE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetPreferenceCommand(Preferences.VO.PreferenceDefinitions, {
      ...deps,
      PreferenceReader: Adapters.Preferences.PreferenceReader,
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
      GetArticleUrlForUserCountQuery: Adapters.Articles.GetArticleUrlForUserCountQuery,
      ListArticleHostBlacklistQuery: Adapters.Articles.ListArticleHostBlacklistQuery,
      ListArticleTitleBlacklistQuery: Adapters.Articles.ListArticleTitleBlacklistQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_OPEN_COMMAND,
    ArticlesCommandHandlers.handleArticleOpenCommand({
      ...deps,
      GetArticleFactsQuery: Adapters.Articles.GetArticleFactsQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_FAVORITE_ADD_COMMAND,
    ArticlesCommandHandlers.handleArticleFavoriteAddCommand({
      ...deps,
      GetArticleFactsQuery: Adapters.Articles.GetArticleFactsQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_FAVORITE_REMOVE_COMMAND,
    ArticlesCommandHandlers.handleArticleFavoriteRemoveCommand({
      ...deps,
      GetArticleFactsQuery: Adapters.Articles.GetArticleFactsQuery,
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
      GetArticleUrlForUserCountQuery: Adapters.Articles.GetArticleUrlForUserCountQuery,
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

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_HOST_BLACKLIST_HOST_ADD_COMMAND,
    ArticlesCommandHandlers.handleArticleHostBlacklistHostAddCommand({
      ...deps,
      GetArticleHostBlacklistHostCountQuery: Adapters.Articles.GetArticleHostBlacklistHostCountQuery,
    }),
  );

  Tools.CommandBus.on(
    ArticlesCommands.ARTICLE_HOST_BLACKLIST_HOST_REMOVE_COMMAND,
    ArticlesCommandHandlers.handleArticleHostBlacklistHostRemoveCommand({
      ...deps,
      GetArticleHostBlacklistHostCountQuery: Adapters.Articles.GetArticleHostBlacklistHostCountQuery,
    }),
  );

  // Sources ================================================================
  Tools.CommandBus.on(
    SourcesCommands.SOURCE_ADD_COMMAND,
    SourcesCommandHandlers.handleSourceAddCommand({
      ...deps,
      repo: Adapters.Sources.SourceRepository,
      SourceUrlResolver: new SourcesServices.SourceUrlResolver(Adapters.Sources),
      GetSourceUrlForUserCountQuery: Adapters.Sources.GetSourceUrlForUserCountQuery,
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
      GetArticleFactsOHQ: Adapters.Articles.GetArticleFactsQuery,
      GetReservedArticleCountQuery: Adapters.Newspapers.GetReservedArticleCountQuery,
      NewspaperDeliveryEmailOHQ: Adapters.Preferences.NewspaperDeliveryEmailOHQ,
      repo: Adapters.Newspapers.NewspaperRepository,
    }),
  );

  // Statistics =============================================================
  Tools.CommandBus.on(
    StatisticsCommands.APP_OPEN_COMMAND,
    StatisticsCommandHandlers.handleAppOpenCommand(deps),
  );
}
