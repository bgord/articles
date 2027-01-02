import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/newspaper-delivery-email-form";
import { api } from "../api";
import * as ui from "../components";
import { useApiCall } from "../hooks/use-api-call";
import { Newspaper } from "../icons";
import { profileRoute } from "../router";

export function ProfileNewspaperDeliveryEmail() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { newspaperDeliveryEmail } = profileRoute.useLoaderData();

  const field = bg.useTextField({ ...Form.email.field, defaultValue: newspaperDeliveryEmail ?? "" });

  const mutation = useApiCall({
    perform: () =>
      api.post("/preferences/newspaper-delivery-email/update", {
        body: { newspaperDeliveryEmail: field.value ?? "" },
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
    },
  });

  return (
    <ui.Card>
      <ui.CardHeader icon={Newspaper}>{t("profile.newspaper_delivery_email.header")}</ui.CardHeader>

      <ui.CardHint>{t("profile.newspaper_delivery_email.hint")}</ui.CardHint>

      <form aria-busy={mutation.isLoading} data-stack="x" onSubmit={mutation.handleSubmit} {...ui.Gap.inline}>
        <input
          aria-label={t("profile.newspaper_delivery_email.header")}
          className="c-input"
          data-md-grow="1"
          data-minw="0"
          maxLength={Form.email.pattern.max}
          placeholder={t("profile.newspaper_delivery_email.placeholder")}
          required
          type="email"
          {...ui.FieldWidth}
          {...bg.Autocomplete.off}
          {...field.input.props}
        />

        {field.changed && (
          <ui.InlineEditActions
            disabled={field.empty || mutation.isLoading}
            onCancel={bg.exec([field.clear, mutation.reset])}
          />
        )}
      </form>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.newspaper_delivery_email.error")}
        </output>
      )}
    </ui.Card>
  );
}
