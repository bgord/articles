import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Ban, Plus } from "lucide-react";
import { Form } from "../../app/services/article-title-blacklist-token-add-form";
import * as ui from "../components";
import { profileRoute } from "../router";
import { ProfileTitleBlacklistTokenRemove } from "./profile-title-blacklist-token-remove";

export function ProfileTitleBlacklist() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { titleBlacklist } = profileRoute.useLoaderData();

  const failure = bg.useToggle({ name: "title-blacklist-token-remove-failure" });
  const field = bg.useTextField(Form.token.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/title-blacklist/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ token: field.value }),
      }),
    onSuccess: async (_, context) => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
      bg.Fields.clearAll([field]);
      context.form?.reset();
    },
  });

  return (
    <section className="c-card" data-variant="flat" {...ui.Spacing.surface} {...ui.Gap.related}>
      <div data-stack="x" {...ui.Gap.cluster}>
        <Ban data-color="neutral-400" data-size="sm" />
        <h2 data-grow="1">{t("profile.title_blacklist.header")}</h2>
        {titleBlacklist.data.length > 0 && (
          <span className="c-badge" data-tone="soft" data-variant="outline">
            {titleBlacklist.data.length}
          </span>
        )}
      </div>

      <div data-color="neutral-500">{t("profile.title_blacklist.hint")}</div>

      <form
        aria-busy={mutation.isLoading}
        data-stack="x"
        onSubmit={mutation.handleSubmit}
        {...bg.Rhythm(400).times(1).style.maxWidth}
        {...ui.Gap.inline}
      >
        <input
          aria-label={t("profile.title_blacklist.header")}
          className="c-input"
          data-grow="1"
          data-minw="0"
          maxLength={Form.token.pattern.max}
          minLength={Form.token.pattern.min}
          pattern={Form.token.pattern.regex}
          placeholder={t("profile.title_blacklist.placeholder")}
          required
          {...bg.Autocomplete.off}
          {...field.input.props}
          onChange={(event) => {
            field.set(event.currentTarget.value.toLowerCase());
            if (mutation.isError) mutation.reset();
          }}
        />

        <ui.IconButton
          aria-label={t("profile.title_blacklist.add.cta")}
          disabled={field.empty || mutation.isLoading}
          title={t("profile.title_blacklist.add.cta")}
          tone="brand"
          type="submit"
        >
          <Plus data-size="sm" />
        </ui.IconButton>
      </form>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.title_blacklist.add.error")}
        </output>
      )}

      {titleBlacklist.data.length > 0 && (
        <ul
          aria-label={t("profile.title_blacklist.header")}
          data-stack="x"
          data-wrap="wrap"
          {...ui.Gap.cluster}
        >
          {titleBlacklist.data.map((item) => (
            <li key={item.token}>
              <span className="c-badge" data-variant="outline" {...ui.Gap.inline}>
                {item.token}
                <ProfileTitleBlacklistTokenRemove {...item} {...failure} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {titleBlacklist.data.length === 0 && (
        <div data-color="neutral-600" data-fs="sm">
          {t("profile.title_blacklist.empty")}
        </div>
      )}

      {failure.on && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.title_blacklist.remove.error")}
        </output>
      )}
    </section>
  );
}
