import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleContentReader } from "./article-content-reader.adapter";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export function createNewspapersAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return { ArticleContentReader: createArticleContentReader(Env, deps) };
}
