import * as bg from "@bgord/ui";
import * as ui from "../components";
import { rootRoute } from "../router";
import { ProfileAccountDelete } from "../sections/profile-account-delete";
import { ProfileAppBadge } from "../sections/profile-app-badge";
import { ProfileArticleResurfacing } from "../sections/profile-article-resurfacing";
import { ProfileHostBlacklist } from "../sections/profile-host-blacklist";
import { ProfileLanguageSelector } from "../sections/profile-language-selector";
import { ProfileNewspaperDeliveryEmail } from "../sections/profile-newspaper-delivery-email";
import { ProfilePasswordChange } from "../sections/profile-password-change";
import { ProfileTitleBlacklist } from "../sections/profile-title-blacklist";
import { ProfileUnreadReminder } from "../sections/profile-unread-reminder";
import { ProfileWeeklySummary } from "../sections/profile-weekly-summary";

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

      <ProfileTitleBlacklist />

      <ProfileHostBlacklist />

      <ProfileNewspaperDeliveryEmail />

      <ProfileWeeklySummary />

      <ProfileUnreadReminder />

      <ProfileArticleResurfacing />

      <ProfileAppBadge />

      <ProfileLanguageSelector />

      <ProfilePasswordChange />

      <ProfileAccountDelete />
    </ui.Main>
  );
}
