import * as tools from "@bgord/tools";
import { NewspaperStatusEnum } from "../value-objects/newspaper-status";
import { NewspaperReservationWindow } from "./newspaper-reservation-window";

export class NewspaperEffectiveStatus {
  private readonly start: tools.Timestamp;

  constructor(now: tools.Timestamp) {
    this.start = new NewspaperReservationWindow(now).start();
  }

  of(status: NewspaperStatusEnum, createdAt: tools.TimestampValueType): NewspaperStatusEnum {
    const stalled = tools.Timestamp.fromValueSafe(createdAt).isBeforeOrEqual(this.start);

    return status === NewspaperStatusEnum.scheduled && stalled ? NewspaperStatusEnum.stalled : status;
  }
}
