import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Sources.Ports.SourceRepositoryPort;
};

export const handleSourceRemoveCommand =
  (deps: Dependencies) => async (command: Sources.Commands.SourceRemoveCommandType) => {
    const source = await deps.repo.load(command.payload.sourceId);
    command.revision.validate(source.revision.value);
    source.remove(command.payload.requesterId);
    await deps.repo.save(source);
  };
