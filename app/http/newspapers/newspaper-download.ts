import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";

type Dependencies = {
  Clock: bg.ClockPort;
  GetArticleFactsOHQ: Articles.OHQ.GetArticleFactsOHQ;
  GetNewspaperArticlesQuery: Newspapers.Queries.GetNewspaperArticles;
  ArticleContentReader: Newspapers.Ports.ArticleContentReaderPort;
};

export const NewspaperDownload = (deps: Dependencies): bg.EndpointPort => {
  const composer = new Newspapers.Services.NewspaperComposer(deps);

  return async (context) => {
    const userId = context.identity.authenticatedUserId();
    const articleIds = v.parse(v.array(Articles.VO.ArticleId), context.request.queries()["articleIds"]);

    Newspapers.Invariants.NewspaperArticleCount.enforce({ count: tools.Int.nonNegative(articleIds.length) });
    Newspapers.Invariants.NewspaperArticlesAreDistinct.enforce({ articleIds });

    for (const articleId of articleIds) {
      const { article } = Articles.Invariants.ArticleFactsExist.enforce({
        article: await deps.GetArticleFactsOHQ.execute(articleId),
      });
      Articles.Invariants.ArticleBelongsToUser.enforce({ userId: article.userId, requesterId: userId });
      Newspapers.Invariants.NewspaperArticleKindIsSupported.enforce({ kind: article.kind });
    }

    const composition = await composer.compose(
      await deps.GetNewspaperArticlesQuery.execute(articleIds),
      deps.Clock.now(),
    );

    Newspapers.Invariants.NewspaperHasReadableArticles.enforce({
      count: tools.Int.nonNegative(composition.articleIds.length),
    });

    return composition.file.toResponse();
  };
};
