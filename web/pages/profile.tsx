import * as bg from "@bgord/ui";
import * as ui from "../components";
import { ProfileAvatarChange } from "../sections/profile-avatar-change";

export function Profile() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <div data-stack="x" {...ui.Gap.related}>
        <h1 data-grow="1">{t("profile.header")}</h1>
        <ui.Logout />
      </div>

      <ProfileAvatarChange />
    </ui.Main>
  );
}
