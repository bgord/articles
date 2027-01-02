import { redirect } from "@tanstack/react-router";
import type { Api } from "../../server";
import { createApiClient } from "./api-client";

export const api = createApiClient<Api>({
  onUnauthorized: () => {
    throw redirect({ href: "/public/login.html", reloadDocument: true });
  },
});
