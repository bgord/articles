import * as bg from "@bgord/ui";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";

const slots = Array.from({ length: NewspaperArticleCountMax }, (_, slot) => slot);

export function NewspaperFooter() {
  const t = bg.useTranslations();
  const newspaper = useNewspaper();

  if (!newspaper.active) return null;

  return (
    <div
      data-bct="alpha-medium"
      data-bottom="0"
      data-bst="solid"
      data-bwt="hairline"
      data-left="0"
      data-position="fixed"
      data-right="0"
      data-safe-area="bottom"
      data-z="3"
      style={{
        backdropFilter: "blur(12px)",
        backgroundColor: "color-mix(in oklab, var(--color-neutral-950) 88%, transparent)",
      }}
    >
      <div
        data-cross="center"
        data-maxw="md"
        data-mx="auto"
        data-py="3"
        data-stack="x"
        {...ui.Spacing.gutter}
        {...ui.Gap.cluster}
      >
        <div data-grow="1" data-stack="y" {...ui.Gap.inline}>
          <span data-color="neutral-200" data-fs="sm" data-fw="medium" data-transform="font-variant-numeric">
            {t("inbox.newspaper.count", {
              count: newspaper.articleIds.length,
              max: NewspaperArticleCountMax,
            })}
          </span>

          <div aria-hidden="true" data-stack="x" {...ui.Gap.inline}>
            {slots.map((slot) => (
              <div
                data-bg={slot < newspaper.articleIds.length ? "brand-400" : "neutral-800"}
                data-br="pill"
                key={slot}
                style={{ width: 16, height: 4 }}
              />
            ))}
          </div>
        </div>

        <ui.ButtonCancel onClick={newspaper.close} />
      </div>
    </div>
  );
}
