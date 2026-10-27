import * as bg from "@bgord/ui";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { CircleHelp, Keyboard } from "lucide-react";
import * as ui from "../components";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ShortcutGroup } from "./shortcut-group";

export function Shortcuts() {
  const { width } = bg.useWindowDimensions();
  const t = bg.useTranslations();
  const navigate = useNavigate();

  const shortcuts = bg.useToggle({ name: "shortcuts" });
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  bg.useShortcuts({
    [ShortcutDefinitions.GoToInbox.trigger]: () => navigate({ to: "/" }),
    [ShortcutDefinitions.GoToArchive.trigger]: () => navigate({ to: "/archive" }),
    [ShortcutDefinitions.GoToSources.trigger]: () => navigate({ to: "/sources" }),
    [ShortcutDefinitions.GoToProfile.trigger]: () => navigate({ to: "/profile" }),
    [ShortcutDefinitions.ToggleHelp.trigger]: shortcuts.toggle,
    [ShortcutDefinitions.CloseHelp.trigger]: shortcuts.disable,
  });

  if (!width || width <= 768) return null;

  const groups: Record<string, { header: string; shortcuts: Array<ShortcutDefinitions.ShortcutType> }> = {
    "/": { header: t("app.inbox"), shortcuts: ShortcutDefinitions.InboxGroup },
    "/archive": { header: t("app.archive"), shortcuts: ShortcutDefinitions.ArchiveGroup },
    "/sources": { header: t("app.sources"), shortcuts: ShortcutDefinitions.SourcesGroup },
    "/profile": { header: t("app.profile"), shortcuts: ShortcutDefinitions.ProfileGroup },
  };

  const group = groups[pathname];

  return (
    <>
      <button
        aria-label={t("app.shortcuts.help")}
        className="c-button"
        data-bottom="4"
        data-interaction="subtle-scale"
        data-position="fixed"
        data-right="4"
        data-variant="secondary"
        onClick={shortcuts.enable}
        title={t("app.shortcuts.help")}
        type="button"
        {...shortcuts.props.controller}
      >
        <CircleHelp data-size="md" />
      </button>

      <ui.Dialog {...shortcuts}>
        <ui.DialogHeader>
          <span data-stack="x" {...ui.Gap.cluster}>
            <Keyboard data-size="sm" />
            {t("app.shortcuts.header")}
          </span>
        </ui.DialogHeader>

        {group && <ShortcutGroup {...group} />}

        <ShortcutGroup header={t("app.shortcuts.global")} shortcuts={ShortcutDefinitions.GlobalGroup} />

        <ui.DialogDismiss onClick={shortcuts.disable} />
      </ui.Dialog>
    </>
  );
}
