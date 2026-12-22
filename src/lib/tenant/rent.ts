export const RENT_PROOF_MAX_BYTES = 10 * 1024 * 1024;
export const RENT_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type RentConfirmationStatus = "submitted" | "verified" | "rejected";

export function rentProofExtension(mime: string, fileName: string): string | null {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "application/pdf") return "pdf";
  const fromName = fileName.split(".").pop()?.toLowerCase();
  if (fromName === "jpg" || fromName === "jpeg") return "jpg";
  if (fromName === "png" || fromName === "webp" || fromName === "pdf") return fromName;
  return null;
}

export function isAllowedRentProof(mime: string, size: number): boolean {
  return (
    size > 0 &&
    size <= RENT_PROOF_MAX_BYTES &&
    (RENT_PROOF_MIME_TYPES as readonly string[]).includes(mime)
  );
}

/**
 * Live storage RLS expects `{org_id}/{property_id}/...`.
 * Tenant policy reads the property UUID from the second path segment.
 */
export function rentProofStoragePath(input: {
  organizationId: string;
  propertyId: string;
  tenancyId: string;
  periodMonth: string;
  timestamp: number;
  extension: string;
}): string {
  return `${input.organizationId}/${input.propertyId}/${input.tenancyId}/${input.periodMonth}-${input.timestamp}.${input.extension}`;
}

export function rentStatusLabel(status: RentConfirmationStatus | null): string {
  if (status === "verified") return "Verified · Receipt ready";
  if (status === "submitted") return "Submitted · Awaiting verification";
  if (status === "rejected") return "Rejected · Please re-upload";
  return "Not submitted yet";
}

export function rentHistoryBadge(status: RentConfirmationStatus): string {
  if (status === "verified") return "Verified";
  if (status === "rejected") return "Needs re-upload";
  return "Submitted";
}

export function canSubmitRentForMonth(
  existingStatus: RentConfirmationStatus | null,
  access: "full" | "read_only" | "expired",
): { ok: true } | { ok: false; reason: string } {
  if (access !== "full") {
    return { ok: false, reason: "Rent uploads are closed for this tenancy." };
  }
  if (existingStatus === "verified") {
    return { ok: false, reason: "This month is already verified and cannot be overwritten." };
  }
  if (existingStatus === "submitted") {
    return { ok: false, reason: "This month is already submitted and awaiting verification." };
  }
  return { ok: true };
}
