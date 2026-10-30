import { expect, test as setup } from "@playwright/test";
import * as fixtures from "../../scripts/seed/fixtures";

const personas = {
  empty: fixtures.empty,
  "empty-mutation": fixtures.emptyMutation,
  reader: fixtures.reader,
  "reader-mutation": fixtures.readerMutation,
  "reader-source-mutation": fixtures.readerSourceMutation,
  "reader-archive-mutation": fixtures.readerArchiveMutation,
  hoarder: fixtures.hoarder,
  procrastinator: fixtures.procrastinator,
  "procrastinator-mutation": fixtures.procrastinatorMutation,
  polyglot: fixtures.polyglot,
  "polyglot-mutation": fixtures.polyglotMutation,
  subscriber: fixtures.subscriber,
  disposable: fixtures.disposable,
};

for (const [name, persona] of Object.entries(personas)) {
  setup(`Sign in - ${name}`, async ({ context, baseURL }) => {
    const response = await context.request.post("/api/auth/sign-in/email", {
      data: { email: persona.email, password: fixtures.password },
    });

    await expect(response).toBeOK();

    if ("language" in persona) {
      await context.addCookies([{ name: "language", value: persona.language, url: baseURL }]);
    }

    await context.storageState({ path: `.auth/${name}.json` });
  });
}
