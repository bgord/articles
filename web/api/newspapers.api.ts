import type * as tools from "@bgord/tools";
import * as bg from "@bgord/ui";
import type { NewspaperListResponse } from "../../modules/newspapers/queries/list-newspapers";
import type { NewspaperCursorType } from "../../modules/newspapers/value-objects/newspaper-cursor";

export class Newspapers {
  static async list(request: Request | null): Promise<NewspaperListResponse> {
    return bg.ApiClient.json<NewspaperListResponse>(
      "/api/newspapers",
      request,
      { data: { entries: [], next: null }, count: 0 as tools.IntegerNonNegativeType },
      { method: "QUERY" },
    );
  }

  static async page(cursor: NewspaperCursorType | undefined): Promise<NewspaperListResponse["data"] | null> {
    const response = await bg.ApiClient.json<NewspaperListResponse | null>("/api/newspapers", null, null, {
      method: "QUERY",
      credentials: "include",
      body: JSON.stringify({ cursor }),
    });

    return response?.data ?? null;
  }
}
