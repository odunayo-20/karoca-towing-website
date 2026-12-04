import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendCustomerEmail } = vi.hoisted(() => ({ sendCustomerEmail: vi.fn(async () => "sent" as const) }));
vi.mock("@/lib/email/send-customer-email", () => ({ sendCustomerEmail }));

import { notifyCustomer, trackingUrl } from "./notify";

const job = {
  id: "3f1c1f4a-0000-4000-8000-000000000001",
  reference: 1007,
  locale: "en",
  customerEmail: "ana@example.com",
  status: "en_route" as const,
};

beforeEach(() => sendCustomerEmail.mockClear());

describe("trackingUrl", () => {
  it("points at the status page in the customer's language", () => {
    expect(trackingUrl("de", job.id)).toMatch(/\/de\/request\/3f1c1f4a-0000-4000-8000-000000000001$/);
  });

  it("uses the default language for one the site does not have", () => {
    expect(trackingUrl("xx", job.id)).toMatch(/\/hr\/request\//);
  });
});

describe("notifyCustomer", () => {
  it("does nothing without an email address", async () => {
    expect(await notifyCustomer({ ...job, customerEmail: null })).toBe("skipped");
    expect(sendCustomerEmail).not.toHaveBeenCalled();
  });

  it("writes the status, the link and the phone number, in the customer's language", async () => {
    await notifyCustomer(job);
    const [message] = sendCustomerEmail.mock.calls[0] as unknown as [{ to: string; subject: string; text: string }];
    expect(message.to).toBe("ana@example.com");
    expect(message.subject).toContain("Driver on the way");
    expect(message.subject).toContain("#1007");
    expect(message.text).toContain(`/en/request/${job.id}`);
    expect(message.text).toContain("+385 91 115 5566");

    sendCustomerEmail.mockClear();
    await notifyCustomer({ ...job, locale: "hr" });
    const [croatian] = sendCustomerEmail.mock.calls[0] as unknown as [{ subject: string }];
    expect(croatian.subject).toContain("Vozač je na putu");
  });

  it("reports a failed send instead of throwing", async () => {
    sendCustomerEmail.mockResolvedValueOnce("failed" as never);
    expect(await notifyCustomer(job)).toBe("failed");
  });
});
