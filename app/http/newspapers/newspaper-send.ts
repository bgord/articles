import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Newspapers.Commands.NewspaperSendCommandType>;
};

export const NewspaperSend =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const newspaperId = v.parse(Newspapers.VO.NewspaperId, deps.IdProvider.generate());
    const articleIds = v.parse(v.array(Articles.VO.ArticleId), body["articleIds"]);

    const command = bg.command(
      Newspapers.Commands.NewspaperSendCommand,
      { payload: { newspaperId, articleIds, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return Response.json({ id: newspaperId });
  };
