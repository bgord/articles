import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import { endpoint, respond } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Newspapers.Commands.NewspaperSendCommandType>;
};

export const NewspaperSend = (deps: Dependencies) =>
  endpoint({ body: { articleIds: v.array(Articles.VO.ArticleId) } }, async ({ body, identity }) => {
    const userId = identity.authenticatedUserId();
    const newspaperId = v.parse(Newspapers.VO.NewspaperId, deps.IdProvider.generate());

    const command = bg.command(
      Newspapers.Commands.NewspaperSendCommand,
      { payload: { newspaperId, articleIds: body.articleIds, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return respond({ id: newspaperId });
  });
