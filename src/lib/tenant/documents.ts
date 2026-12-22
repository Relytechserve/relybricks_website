export type TenantDocumentCategory =
  | "agreement"
  | "handover"
  | "receipt"
  | "tenant_kyc"
  | "other"
  | string
  | null;

export type TenantDocumentRow = {
  id: string;
  file_name: string;
  storage_path: string;
  file_size: number | null;
  content_type: string | null;
  created_at: string;
  category: string | null;
  tenancy_id: string | null;
};

export type DocumentGroupId = "lease" | "move_in" | "other";

export function documentGroup(category: string | null, fileName: string): DocumentGroupId {
  const normalized = (category ?? "").toLowerCase();
  if (normalized === "agreement" || /(lease|agreement|contract)/i.test(fileName)) {
    return "lease";
  }
  if (normalized === "handover" || /(move[- ]?in|inventory|handover)/i.test(fileName)) {
    return "move_in";
  }
  return "other";
}

export const DOCUMENT_GROUP_LABELS: Record<DocumentGroupId, string> = {
  lease: "Lease Agreement",
  move_in: "Move-in Photos & Inventory",
  other: "Other Shared Documents",
};

export function groupTenantDocuments(docs: TenantDocumentRow[]): Record<DocumentGroupId, TenantDocumentRow[]> {
  const groups: Record<DocumentGroupId, TenantDocumentRow[]> = {
    lease: [],
    move_in: [],
    other: [],
  };
  for (const doc of docs) {
    groups[documentGroup(doc.category, doc.file_name)].push(doc);
  }
  return groups;
}

export function isVisibleTenantDocument(
  doc: { visible_to_tenant: boolean; category: string | null; tenancy_id: string | null; customer_property_id: string },
  tenancy: { id: string; customer_property_id: string },
): boolean {
  if (!doc.visible_to_tenant) return false;
  if ((doc.category ?? "other") === "bgv") return false;
  if (doc.customer_property_id !== tenancy.customer_property_id) return false;
  return doc.tenancy_id == null || doc.tenancy_id === tenancy.id;
}
