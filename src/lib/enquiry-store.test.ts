import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { saveWebsiteEnquiry } from "./enquiry-store";
import type { WebsiteEnquiry } from "./enquiries";

const enquiry: WebsiteEnquiry = {
  formKind: "contact",
  source: "Website contact form",
  name: "Priya Shah",
  email: "priya@example.com",
  phone: "+91 90000 00000",
  propertyLocation: "Adyar, Chennai",
  message: "Need help with a vacant flat.",
  monthlyRentalValue: null,
  annualRentalValue: null,
  estimatedAnnualManagementFee: null,
  minimumApplied: null,
  subject: "Priya Shah - Relybricks",
};

type Row = Record<string, unknown>;

function createMockClient(options: {
  existing?: Row | null;
  insertError?: { code?: string; message: string } | null;
}) {
  const inserts: { table: string; payload: Row }[] = [];
  const updates: Row[] = [];
  let lookupCount = 0;

  const client = {
    from(table: string) {
      return {
        select() {
          return this;
        },
        is() {
          return this;
        },
        ilike() {
          return this;
        },
        eq() {
          return this;
        },
        insert(payload: Row) {
          inserts.push({ table, payload });
          return {
            select() {
              return {
                async single() {
                  if (table === "customers" && options.insertError) {
                    return { data: null, error: options.insertError };
                  }
                  return { data: { id: "new-prospect", status: "Prospect" }, error: null };
                },
              };
            },
            then(
              resolve: (value: { error: null }) => unknown,
              reject?: (reason: unknown) => unknown,
            ) {
              return Promise.resolve({ error: null }).then(resolve, reject);
            },
          };
        },
        update(payload: Row) {
          updates.push(payload);
          return {
            async eq() {
              return { error: null };
            },
          };
        },
        async maybeSingle() {
          lookupCount += 1;
          if (options.insertError?.code === "23505" && lookupCount > 1) {
            return {
              data: {
                id: "raced-id",
                status: "Prospect",
                phone: null,
                whatsapp: null,
                source: null,
                property_area: null,
                property_full_address: null,
              },
              error: null,
            };
          }
          return { data: options.existing ?? null, error: null };
        },
      };
    },
  };

  return { client, inserts, updates };
}

describe("saveWebsiteEnquiry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a Prospect for a new email", async () => {
    const { client, inserts } = createMockClient({ existing: null });
    const result = await saveWebsiteEnquiry(client as never, enquiry);

    expect(result).toEqual({
      customerId: "new-prospect",
      created: true,
      existingStatus: "Prospect",
    });
    expect(inserts[0]).toMatchObject({
      table: "customers",
      payload: {
        email: "priya@example.com",
        status: "Prospect",
        lifecycle_stage: "prospect",
        source: "Website contact form",
      },
    });
    expect(inserts[1]?.table).toBe("customer_notes");
    expect(inserts[1]?.payload.is_customer_visible).toBe(false);
  });

  it("does not create a duplicate when the email already belongs to an Active customer", async () => {
    const { client, inserts, updates } = createMockClient({
      existing: {
        id: "active-id",
        status: "Active",
        phone: "+91 111",
        whatsapp: null,
        source: "Referral",
        property_area: "Besant Nagar",
        property_full_address: "Besant Nagar",
      },
    });

    const result = await saveWebsiteEnquiry(client as never, enquiry);

    expect(result.created).toBe(false);
    expect(result.customerId).toBe("active-id");
    expect(inserts).toHaveLength(1);
    expect(inserts[0]?.table).toBe("customer_notes");
    expect(String(inserts[0]?.payload.body)).toContain("Existing Active record");
    expect(updates).toHaveLength(0);
  });

  it("fills empty Prospect fields and logs a note for a repeat enquiry", async () => {
    const { client, inserts, updates } = createMockClient({
      existing: {
        id: "prospect-id",
        status: "Prospect",
        phone: null,
        whatsapp: null,
        source: null,
        property_area: null,
        property_full_address: null,
      },
    });

    const result = await saveWebsiteEnquiry(client as never, enquiry);

    expect(result.created).toBe(false);
    expect(inserts[0]?.table).toBe("customer_notes");
    expect(updates[0]).toMatchObject({
      phone: "+91 90000 00000",
      source: "Website contact form",
      property_area: "Adyar, Chennai",
    });
  });
});
