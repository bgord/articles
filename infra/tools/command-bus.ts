import * as bg from "@bgord/bun";
import type * as ArticlesCommands from "+articles/commands";
import type * as NewspapersCommands from "+newspapers/commands";
import type * as PreferencesCommands from "+preferences/commands";
import type * as SourcesCommands from "+sources/commands";

type Dependencies = { Logger: bg.LoggerPort; Clock: bg.ClockPort };

type AcceptedCommand =
  | bg.Preferences.Commands.SetUserLanguageCommandType
  | PreferencesCommands.UpdateProfileAvatarCommandType
  | PreferencesCommands.RemoveProfileAvatarCommandType
  | PreferencesCommands.WeeklySummarySetCommandType
  | PreferencesCommands.UnreadReminderSetCommandType
  | PreferencesCommands.NewspaperDeliveryEmailSetCommandType
  | ArticlesCommands.ArticleAddCommandType
  | ArticlesCommands.ArticleOpenCommandType
  | ArticlesCommands.ArticleReadCommandType
  | ArticlesCommands.ArticleDismissCommandType
  | ArticlesCommands.ArticleRestoreCommandType
  | ArticlesCommands.ArticleDeliverCommandType
  | ArticlesCommands.ArticleTitleBlacklistTokenAddCommandType
  | ArticlesCommands.ArticleTitleBlacklistTokenRemoveCommandType
  | SourcesCommands.SourceAddCommandType
  | SourcesCommands.SourceRemoveCommandType
  | NewspapersCommands.NewspaperSendCommandType;

export function createCommandBus(deps: Dependencies): bg.CommandBusPort<AcceptedCommand> {
  const emittery = new bg.CommandBusEmitteryAdapter<AcceptedCommand>();
  const inner = new bg.CommandBusStrictAdapter<AcceptedCommand>({ inner: emittery });

  return new bg.CommandBusWithLoggerAdapter<AcceptedCommand>({ inner, ...deps });
}
