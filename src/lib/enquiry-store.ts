import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  buildEnquiryNote,
  escapeIlikeExact,
  isCalculatorFormKind,
  type WebsiteEnquiry,
} from "@/lib/enquiries";

const CUSTOMER_LOOKUP_COLUMNS =
  "id, name, email, phone, whatsapp, status, source, notes, property_area, property_full_address, archived_at";

export type SavedEnquiryResult = {
  customerId: string;
  created: boolean;
  existingStatus: string | null;
};

type CustomerLookupRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  status: string;
  source: string | null;
  notes: string | null;
  property_area: string | null;
  property_full_address: string | null;
  archived_at: string | null;
};

export function createEnquiryServiceClient(): SupabaseClient | null {
  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function findActiveCustomerByEmail(
  supabase: SupabaseClient,
  email: string,
): Promise<CustomerLookupRow | null> {
  const { data, error } = await supabase
    .from("customers")
    .select(CUSTOMER_LOOKUP_COLUMNS)
    .is("archived_at", null)
    .ilike("email", escapeIlikeExact(email))
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as CustomerLookupRow | null) ?? null;
}

async function insertInternalNote(
  supabase: SupabaseClient,
  customerId: string,
  body: string,
): Promise<void> {
  const { error } = await supabase.from("customer_notes").insert({
    customer_id: customerId,
    body,
    is_customer_visible: false,
    author_email: "website-enquiry@relybricks.com",
  });

  if (error) {
    throw new Error(error.message);
  }
}

function prospectInsertPayload(enquiry: WebsiteEnquiry, note: string) {
  return {
    name: enquiry.name,
    email: enquiry.email,
    phone: enquiry.phone,
    whatsapp: isCalculatorFormKind(enquiry.formKind) ? enquiry.phone : null,
    preferred_contact: enquiry.phone ? "both" : "email",
    status: "Prospect",
    lifecycle_stage: "prospect",
    source: enquiry.source,
    notes: note,
    property_area: enquiry.propertyLocation,
    property_full_address: enquiry.propertyLocation,
  };
}

async function fillEmptyProspectFields(
  supabase: SupabaseClient,
  existing: CustomerLookupRow,
  enquiry: WebsiteEnquiry,
): Promise<void> {
  if (existing.status !== "Prospect") return;

  const patch: Record<string, string> = {};
  if (!existing.phone && enquiry.phone) patch.phone = enquiry.phone;
  if (
    isCalculatorFormKind(enquiry.formKind) &&
    !existing.whatsapp &&
    enquiry.phone
  ) {
    patch.whatsapp = enquiry.phone;
  }
  if (!existing.source) patch.source = enquiry.source;
  if (!existing.property_area && enquiry.propertyLocation) {
    patch.property_area = enquiry.propertyLocation;
  }
  if (!existing.property_full_address && enquiry.propertyLocation) {
    patch.property_full_address = enquiry.propertyLocation;
  }

  if (Object.keys(patch).length === 0) return;

  const { error } = await supabase.from("customers").update(patch).eq("id", existing.id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function saveWebsiteEnquiry(
  supabase: SupabaseClient,
  enquiry: WebsiteEnquiry,
): Promise<SavedEnquiryResult> {
  const existing = await findActiveCustomerByEmail(supabase, enquiry.email);

  if (existing) {
    const note = buildEnquiryNote(enquiry, {
      duplicate: true,
      existingStatus: existing.status,
    });
    await insertInternalNote(supabase, existing.id, note);
    await fillEmptyProspectFields(supabase, existing, enquiry);
    return {
      customerId: existing.id,
      created: false,
      existingStatus: existing.status,
    };
  }

  const note = buildEnquiryNote(enquiry, { duplicate: false });
  const { data, error } = await supabase
    .from("customers")
    .insert(prospectInsertPayload(enquiry, note))
    .select("id, status")
    .single();

  if (error) {
    // Unique email index: another request created the row first.
    if (error.code === "23505") {
      const raced = await findActiveCustomerByEmail(supabase, enquiry.email);
      if (raced) {
        const duplicateNote = buildEnquiryNote(enquiry, {
          duplicate: true,
          existingStatus: raced.status,
        });
        await insertInternalNote(supabase, raced.id, duplicateNote);
        return {
          customerId: raced.id,
          created: false,
          existingStatus: raced.status,
        };
      }
    }
    throw new Error(error.message);
  }

  const customerId = (data as { id: string }).id;
  await insertInternalNote(supabase, customerId, note);

  return {
    customerId,
    created: true,
    existingStatus: "Prospect",
  };
}
