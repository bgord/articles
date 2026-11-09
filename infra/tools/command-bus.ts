import * as bg from "@bgord/bun";
import type * as ArticlesCommands from "+articles/commands";
import type * as NewspapersCommands from "+newspapers/commands";
import type * as SourcesCommands from "+sources/commands";
import type * as StatisticsCommands from "+statistics/commands";

type Dependencies = { Logger: bg.LoggerPort; Clock: bg.ClockPort };

type AcceptedCommand =
  | bg.Preferences.Commands.SetUserLanguageCommandType
  | bg.Preferences.Commands.SetPreferenceCommandType
  | ArticlesCommands.ArticleAddCommandType
  | ArticlesCommands.ArticleOpenCommandType
  | ArticlesCommands.ArticleReadCommandType
  | ArticlesCommands.ArticleDismissCommandType
  | ArticlesCommands.ArticleRestoreCommandType
  | ArticlesCommands.ArticleDeliverCommandType
  | ArticlesCommands.ArticleFavoriteAddCommandType
  | ArticlesCommands.ArticleFavoriteRemoveCommandType
  | ArticlesCommands.ArticleTitleBlacklistTokenAddCommandType
  | ArticlesCommands.ArticleTitleBlacklistTokenRemoveCommandType
  | ArticlesCommands.ArticleHostBlacklistHostAddCommandType
  | ArticlesCommands.ArticleHostBlacklistHostRemoveCommandType
  | SourcesCommands.SourceAddCommandType
  | SourcesCommands.SourceRemoveCommandType
  | NewspapersCommands.NewspaperSendCommandType
  | StatisticsCommands.AppOpenCommandType;

export function createCommandBus(deps: Dependencies): bg.CommandBusPort<AcceptedCommand> {
  const inMemory = new bg.CommandBusInMemoryAdapter<AcceptedCommand>();
  const inner = new bg.CommandBusStrictAdapter<AcceptedCommand>({ inner: inMemory });

  return new bg.CommandBusWithLoggerAdapter<AcceptedCommand>({ inner, ...deps });
}
