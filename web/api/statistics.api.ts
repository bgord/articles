import type { Statistics as StatisticsType } from "../../modules/statistics/queries/get-statistics";
import { apiFor, jsonOr } from "./client";

export class Statistics {
  static async get(request: Request | null): Promise<StatisticsType | null> {
    return jsonOr(apiFor(request).statistics.$get(), null);
  }

  /* v8 ignore next 3 */
  static async appOpen(request: Request): Promise<void> {
    await apiFor(request).statistics["app-open"].$post();
  }
}
