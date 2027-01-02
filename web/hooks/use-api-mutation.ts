import * as bg from "@bgord/ui";
import type { ClientResponse } from "hono/client";

type MutationOptions = Parameters<typeof bg.useMutation>[0];

type MutationContext = Parameters<NonNullable<MutationOptions["onSuccess"]>>[1];

type Options<Result> = Omit<MutationOptions, "perform" | "onSuccess"> & {
  perform: () => Promise<Result>;
  onSuccess?: (response: Extract<Result, { ok: true }>, context: MutationContext) => void | Promise<void>;
};

// bg.useMutation calls onSuccess only for response.ok, hence the narrowing
export function useApiMutation<Result extends ClientResponse<unknown>>(options: Options<Result>) {
  const { perform, onSuccess, ...rest } = options;

  return bg.useMutation({
    ...rest,
    perform: perform as unknown as MutationOptions["perform"],
    onSuccess: (response, context) =>
      onSuccess?.(response as unknown as Extract<Result, { ok: true }>, context),
  });
}
