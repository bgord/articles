import * as bg from "@bgord/ui";
import { hc } from "hono/client";
import type { Api } from "../../server";

// During SSR the incoming request is forwarded in-process, in the browser there is none
export const apiFor = (request: Request | null) =>
  hc<Api>("/", {
    // hc always passes the path as a string
    fetch: ((path: string, init?: RequestInit) => bg.ApiClient.fetch(path, request, init)) as typeof fetch,
    init: { credentials: "include" },
  }).api;

export const api = apiFor(null);
