import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Globe, Plus } from "lucide-react";
import { useRef } from "react";
import { Form } from "../../app/services/article-host-blacklist-host-add-form";
import * as ui from "../components";
import { profileRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ProfileHostBlacklistHostRemove } from "./profile-host-blacklist-host-remove";

export function ProfileHostBlacklist() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { hostBlacklist } = profileRoute.useLoaderData();

  const failure = bg.useToggle({ name: "host-blacklist-host-remove-failure" });
  const field = bg.useTextField(Form.host.field);
  const input = useRef<HTMLInputElement>(null);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusHostBlacklist.trigger]: (event) => {
      event.preventDefault();
      input.current?.focus();
    },
  });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/host-blacklist/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ host: field.value }),
      }),
    onSuccess: async (_, context) => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
      bg.Fields.clearAll([field]);
      context.form?.reset();
    },
  });

  return (
    <ui.Card>
      <ui.CardHeader
        end={
          hostBlacklist.data.length > 0 && (
            <span className="c-badge" data-tone="soft" data-variant="outline">
              {hostBlacklist.data.length}
            </span>
          )
        }
        icon={Globe}
      >
        {t("profile.host_blacklist.header")}
      </ui.CardHeader>

      <ui.CardHint>{t("profile.host_blacklist.hint")}</ui.CardHint>

      <form
        aria-busy={mutation.isLoading}
        data-stack="x"
        onSubmit={mutation.handleSubmit}
        {...bg.Rhythm(400).times(1).style.maxWidth}
        {...ui.Gap.inline}
      >
        <input
          aria-label={t("profile.host_blacklist.header")}
          className="c-input"
          data-grow="1"
          data-minw="0"
          maxLength={Form.host.pattern.max}
          pattern={Form.host.pattern.regex}
          placeholder={t("profile.host_blacklist.placeholder")}
          ref={input}
          required
          {...bg.Autocomplete.off}
          {...field.input.props}
          onChange={(event) => {
            field.set(event.currentTarget.value.toLowerCase());
            if (mutation.isError) mutation.reset();
          }}
        />

        <ui.IconButton
          aria-label={t("profile.host_blacklist.add.cta")}
          disabled={field.empty || mutation.isLoading}
          title={t("profile.host_blacklist.add.cta")}
          tone="brand"
          type="submit"
        >
          <Plus data-size="sm" />
        </ui.IconButton>
      </form>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.host_blacklist.add.error")}
        </output>
      )}

      {hostBlacklist.data.length > 0 && (
        <ul
          aria-label={t("profile.host_blacklist.header")}
          data-stack="x"
          data-wrap="wrap"
          {...ui.Gap.cluster}
        >
          {hostBlacklist.data.map((item) => (
            <li key={item.host}>
              <span className="c-badge" data-variant="outline" {...ui.Gap.inline}>
                {item.host}
                <ProfileHostBlacklistHostRemove {...item} {...failure} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {hostBlacklist.data.length === 0 && (
        <div data-color="neutral-600" data-fs="sm">
          {t("profile.host_blacklist.empty")}
        </div>
      )}

      {failure.on && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.host_blacklist.remove.error")}
        </output>
      )}
    </ui.Card>
  );
}
