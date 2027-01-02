import { hc } from "hono/client";
import type { Api } from "../../server";

export const api = hc<Api>("/", { init: { credentials: "include" } }).api;
