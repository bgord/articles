import * as bg from "@bgord/ui";
import { X } from "lucide-react";
import { IconButton } from "./icon-button";

export function ClearButton(props: React.JSX.IntrinsicElements["button"]) {
  const t = bg.useTranslations();

  return (
    <IconButton
      aria-label={t("app.clear")}
      data-disp={props.disabled ? "none" : undefined}
      data-md-disp={props.disabled ? "flex" : undefined}
      title={t("app.clear")}
      {...props}
    >
      <X data-size="sm" />
    </IconButton>
  );
}
