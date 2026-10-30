import * as bg from "@bgord/ui";
import type { NewspaperListResponse } from "../../modules/newspapers/queries/list-newspapers";

export class Newspapers {
  static async list(request: Request | null): Promise<NewspaperListResponse> {
    return bg.ApiClient.json<NewspaperListResponse>(
      "/api/newspapers",
      request,
      { data: { entries: [], next: null } },
      { method: "QUERY" },
    );
  }
}
