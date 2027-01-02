import * as bg from "@bgord/ui";
import { type ApiCall, ApiError } from "../api/api-client";

type MutationOptions = Parameters<typeof bg.useMutation>[0];

type MutationContext = Parameters<NonNullable<MutationOptions["onSuccess"]>>[1];

type Options<Output, Code extends string> = Omit<MutationOptions, "perform" | "onSuccess"> & {
  perform: () => ApiCall<Output, Code>;
  onSuccess?: (output: Output, context: MutationContext) => void | Promise<void>;
  rejections?: Record<Code, bg.TranslationsKeyType>;
};

// bg.useMutation passes only a Response from perform to onSuccess
class OutputResponse<Output> extends Response {
  constructor(readonly output: Output) {
    super();
  }
}

export function useApiCall<Output, Code extends string>(options: Options<Output, Code>) {
  const { perform, onSuccess, rejections, ...rest } = options;

  const mutation = bg.useMutation({
    ...rest,
    perform: async () => new OutputResponse(await perform()),
    onSuccess: (response, context) => onSuccess?.((response as OutputResponse<Output>).output, context),
  });

  const explanations: Record<string, bg.TranslationsKeyType> = rejections ?? {};
  const code = mutation.error instanceof ApiError ? mutation.error.code : null;

  return { ...mutation, rejection: code === null ? null : (explanations[code] ?? null) };
}
