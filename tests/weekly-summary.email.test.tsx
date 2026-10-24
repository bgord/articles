import { describe, expect, test } from "bun:test";
import * as Emails from "+infra/emails";
import * as mocks from "./mocks";

describe("WeeklySummaryEmail", () => {
  test("render - happy path", async () => {
    const html = await Emails.renderEmail(Emails.WeeklySummaryEmail, mocks.weeklySummaryNotificationContent);

    expect(html).toContain(">30 Dec – 5 Jan<");
    expect(html).toContain(">30 Dec – 5 Jan</p>");
    expect(html).toContain(">1,200</div>");
    expect(html).toContain(">added</div>");
    expect(html).toContain(">7</div>");
    expect(html).toContain(">opened</div>");
    expect(html).toContain(">6</div>");
    expect(html).toContain(">read</div>");
    expect(html).toContain(">50</div>");
    expect(html).toContain(">dismissed</div>");
    expect(html).toContain(">0</div>");
    expect(html).toContain(">delivered</div>");
    expect(html).toContain('href="http://localhost:3000/profile"');
    expect(html).toContain(">profile</a>");
    expect(html).toContain(">— Articles</p>");
  });
});
