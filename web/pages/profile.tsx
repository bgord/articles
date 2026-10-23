import * as bg from "@bgord/ui";
import * as ui from "../components";
import { rootRoute } from "../router";
import { ProfileAvatarChange } from "../sections/profile-avatar-change";
import { ProfileLanguageSelector } from "../sections/profile-language-selector";

export function Profile() {
  const t = bg.useTranslations();
  const { session } = rootRoute.useLoaderData();

  return (
    <ui.Main>
      <div data-stack="x" {...ui.Gap.related}>
        <h1 data-grow="1">{t("profile.header")}</h1>
        <ui.Logout />
      </div>

      <div>{session.user.email}</div>

      <ProfileAvatarChange />

      <ProfileLanguageSelector />
    </ui.Main>
  );
}
