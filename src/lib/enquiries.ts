export const ENQUIRY_SOURCES = {
  contact: "Website contact form",
  pricing_calculator: "Website pricing calculator",
  yield_calculator: "Website rental yield calculator",
} as const;

export type EnquiryFormKind = keyof typeof ENQUIRY_SOURCES;

export function isCalculatorFormKind(formKind: EnquiryFormKind): boolean {
  return formKind === "pricing_calculator" || formKind === "yield_calculator";
}

export const HONEYPOT_FIELD = "_gotcha";

export const ENQUIRY_LIMITS = {
  name: 120,
  email: 254,
  phone: 40,
  propertyLocation: 200,
  message: 4000,
  numeric: 20,
} as const;

export type WebsiteEnquiry = {
  formKind: EnquiryFormKind;
  source: (typeof ENQUIRY_SOURCES)[EnquiryFormKind];
  name: string;
  email: string;
  phone: string | null;
  propertyLocation: string | null;
  message: string | null;
  monthlyRentalValue: string | null;
  annualRentalValue: string | null;
  estimatedAnnualManagementFee: string | null;
  minimumApplied: string | null;
  subject: string;
};

export type EnquiryParseResult =
  | { ok: true; enquiry: WebsiteEnquiry }
  | { ok: false; spam: true }
  | { ok: false; spam: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalField(value: string, max: number): string | null {
  if (!value) return null;
  return value.slice(0, max);
}

function isValidEmail(email: string): boolean {
  return email.length <= ENQUIRY_LIMITS.email && EMAIL_PATTERN.test(email);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function escapeIlikeExact(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export function parseWebsiteEnquiry(formData: FormData): EnquiryParseResult {
  if (readField(formData, HONEYPOT_FIELD)) {
    return { ok: false, spam: true };
  }

  const rawSource = readField(formData, "source");
  const formKind: EnquiryFormKind =
    rawSource === "pricing_calculator"
      ? "pricing_calculator"
      : rawSource === "yield_calculator"
        ? "yield_calculator"
        : "contact";

  const name = readField(formData, "name");
  const email = normalizeEmail(readField(formData, "email"));
  const phone = optionalField(readField(formData, "phone"), ENQUIRY_LIMITS.phone);
  const propertyLocation = optionalField(
    readField(formData, "property_location"),
    ENQUIRY_LIMITS.propertyLocation,
  );
  const message = optionalField(readField(formData, "message"), ENQUIRY_LIMITS.message);

  if (!name) {
    return { ok: false, spam: false, error: "Please enter your name." };
  }
  if (name.length > ENQUIRY_LIMITS.name) {
    return { ok: false, spam: false, error: "Please enter a shorter name." };
  }
  if (!email || !isValidEmail(email)) {
    return { ok: false, spam: false, error: "Please enter a valid email address." };
  }
  if (formKind === "contact" && !message) {
    return { ok: false, spam: false, error: "Please enter a message." };
  }
  if (formKind === "yield_calculator" && !propertyLocation) {
    return {
      ok: false,
      spam: false,
      error: "Please enter the property location in Chennai.",
    };
  }

  const monthlyRentalValue = optionalField(
    readField(formData, "monthly_rental_value"),
    ENQUIRY_LIMITS.numeric,
  );
  const annualRentalValue = optionalField(
    readField(formData, "annual_rental_value"),
    ENQUIRY_LIMITS.numeric,
  );
  const estimatedAnnualManagementFee = optionalField(
    readField(formData, "estimated_annual_management_fee"),
    ENQUIRY_LIMITS.numeric,
  );
  const minimumApplied = optionalField(readField(formData, "minimum_applied"), 8);

  const subjectFromForm = readField(formData, "_subject");
  const subject =
    subjectFromForm ||
    (formKind === "pricing_calculator"
      ? `${name} - RelyBricks pricing estimate`
      : formKind === "yield_calculator"
        ? `${name} - RelyBricks rental yield estimate`
        : `${name} - Relybricks`);

  return {
    ok: true,
    enquiry: {
      formKind,
      source: ENQUIRY_SOURCES[formKind],
      name,
      email,
      phone,
      propertyLocation,
      message,
      monthlyRentalValue,
      annualRentalValue,
      estimatedAnnualManagementFee,
      minimumApplied,
      subject,
    },
  };
}

export function buildEnquiryNote(
  enquiry: WebsiteEnquiry,
  options: { existingStatus?: string | null; duplicate: boolean },
): string {
  const lines = [
    `Website enquiry (${enquiry.source})`,
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
  ];

  if (enquiry.phone) lines.push(`Phone: ${enquiry.phone}`);
  if (enquiry.propertyLocation) {
    lines.push(`Property location: ${enquiry.propertyLocation}`);
  }
  if (enquiry.message) lines.push(`Message: ${enquiry.message}`);
  if (enquiry.monthlyRentalValue) {
    lines.push(`Monthly rental value: ${enquiry.monthlyRentalValue}`);
  }
  if (enquiry.annualRentalValue) {
    lines.push(`Annual rental value: ${enquiry.annualRentalValue}`);
  }
  if (enquiry.estimatedAnnualManagementFee) {
    lines.push(`Estimated annual management fee: ${enquiry.estimatedAnnualManagementFee}`);
  }
  if (enquiry.minimumApplied) {
    lines.push(`Minimum fee applied: ${enquiry.minimumApplied}`);
  }

  if (options.duplicate) {
    const status = options.existingStatus?.trim() || "existing";
    lines.push(
      `Existing ${status} record matched by email. No duplicate customer row was created.`,
    );
  }

  return lines.join("\n");
}

export function enquiryToFormspreeFormData(enquiry: WebsiteEnquiry): FormData {
  const formData = new FormData();
  formData.set("name", enquiry.name);
  formData.set("email", enquiry.email);
  formData.set("_subject", enquiry.subject);
  formData.set("source", enquiry.source);
  if (enquiry.phone) formData.set("phone", enquiry.phone);
  if (enquiry.propertyLocation) {
    formData.set("property_location", enquiry.propertyLocation);
  }
  if (enquiry.message) formData.set("message", enquiry.message);
  if (enquiry.monthlyRentalValue) {
    formData.set("monthly_rental_value", enquiry.monthlyRentalValue);
  }
  if (enquiry.annualRentalValue) {
    formData.set("annual_rental_value", enquiry.annualRentalValue);
  }
  if (enquiry.estimatedAnnualManagementFee) {
    formData.set(
      "estimated_annual_management_fee",
      enquiry.estimatedAnnualManagementFee,
    );
  }
  if (enquiry.minimumApplied) {
    formData.set("minimum_applied", enquiry.minimumApplied);
  }
  return formData;
}
