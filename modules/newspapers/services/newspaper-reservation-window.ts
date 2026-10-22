import * as tools from "@bgord/tools";

export class NewspaperReservationWindow {
  static readonly DURATION = tools.Duration.Minutes(10);

  constructor(private readonly now: tools.Timestamp) {}

  start(): tools.Timestamp {
    return this.now.subtract(NewspaperReservationWindow.DURATION);
  }
}
