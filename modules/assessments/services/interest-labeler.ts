import * as Articles from "+articles";
import { InterestLabelEnum } from "../value-objects/interest-label";

type InterestLabelerInput = { status: Articles.VO.ArticleStatusEnum; opened: boolean };

export class InterestLabeler {
  static label(article: InterestLabelerInput): InterestLabelEnum | null {
    switch (article.status) {
      case Articles.VO.ArticleStatusEnum.read:
      case Articles.VO.ArticleStatusEnum.delivered:
        return InterestLabelEnum.positive;
      case Articles.VO.ArticleStatusEnum.dismissed:
        return article.opened ? InterestLabelEnum.positive : InterestLabelEnum.negative;
      default:
        return null;
    }
  }
}
