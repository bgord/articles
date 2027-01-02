import * as bg from "@bgord/ui";
import type { ClientResponse } from "hono/client";
import { ApiError, type Rejection } from "../api/client";

type MutationOptions = Parameters<typeof bg.useMutation>[0];

type MutationContext = Parameters<NonNullable<MutationOptions["onSuccess"]>>[1];

type Options<Result> = Omit<MutationOptions, "perform" | "onSuccess"> & {
  perform: () => Promise<Result>;
  onSuccess?: (response: Extract<Result, { ok: true }>, context: MutationContext) => void | Promise<void>;
  rejections?: Record<Rejection<Result>, bg.TranslationsKeyType>;
};

export function useApiMutation<Result extends ClientResponse<unknown>>(options: Options<Result>) {
  const { perform, onSuccess, rejections, ...rest } = options;

  const mutation = bg.useMutation({
    ...rest,
    perform: async () => {
      const response = (await perform()) as unknown as Response;

      if (!response.ok) throw await ApiError.from(response);
      return response;
    },
    // Called only for response.ok, hence the narrowing
    onSuccess: (response, context) =>
      onSuccess?.(response as unknown as Extract<Result, { ok: true }>, context),
  });

  const explanations: Record<string, bg.TranslationsKeyType> = rejections ?? {};
  const code = mutation.error instanceof ApiError ? mutation.error.code : null;

  return { ...mutation, rejection: code === null ? null : (explanations[code] ?? null) };
}
