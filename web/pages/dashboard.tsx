import * as bg from "@bgord/ui";

export function Dashboard() {
  const t = bg.useTranslations();

  return <main>{t("app.name")}</main>;
}
