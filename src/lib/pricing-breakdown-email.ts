import "server-only";

import { isCalculatorFormKind, type WebsiteEnquiry } from "@/lib/enquiries";
import {
  PRICING_BREAKDOWN_HTML_TEMPLATE,
  PRICING_BREAKDOWN_TEXT_TEMPLATE,
} from "@/lib/emails/pricing-breakdown-templates";
import { escapeHtml } from "@/lib/html-escape";
import {
  MANAGEMENT_FEE_RATE_PERCENT,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  calculateAnnualManagementFee,
  formatInr,
} from "@/lib/pricing";

export const PRICING_BREAKDOWN_EMAIL_SUBJECT =
  "Your personalised Relybricks property management fee breakdown";

export const PRICING_BREAKDOWN_LOGO_URL =
  "https://relybricks.com/images/relybricks-email-logo.png";

export const DEFAULT_RESEND_FROM_EMAIL = "Relybricks Team <info@relybricks.com>";
export const PRICING_BREAKDOWN_REPLY_TO = "info@relybricks.com";
export const RESEND_EMAILS_ENDPOINT = "https://api.resend.com/emails";

const MINIMUM_FEE_NOTE = `Minimum annual management fee of ${formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)} applies, as ${MANAGEMENT_FEE_RATE_PERCENT}% of the annual rental value is lower.`;

const HTML_MINIMUM_FEE_NOTE = `<br><span style="display:block; margin-top:4px; font-size:12px; line-height:18px; font-weight:400; color:#64748b;">${MINIMUM_FEE_NOTE}</span>`;

export type PricingBreakdownEmailContent = {
  subject: string;
  html: string;
  text: string;
};

export type PricingBreakdownEmailInput = {
  name: string;
  propertyLocation: string | null;
  monthlyRentalValue: number;
};

function stripTemplateDocumentation(html: string): string {
  return html.replace(
    /<!--\s*RELYBRICKS - PERSONALISED FEE BREAKDOWN[\s\S]*?-->\s*/,
    "",
  );
}

function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, rawKey: string) => {
    const key = rawKey.trim();
    if (!(key in values)) {
      throw new Error(`Missing pricing breakdown template value: ${key}`);
    }
    return values[key];
  });
}

function locationClause(propertyLocation: string | null, escape: boolean): string {
  const location = propertyLocation?.trim() ?? "";
  if (!location) return " for your property";
  const rendered = escape ? escapeHtml(location) : location;
  return ` for your property in ${rendered}`;
}

export function parseMonthlyRentalValue(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value.replace(/,/g, "").trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function buildPricingBreakdownEmail(
  input: PricingBreakdownEmailInput,
): PricingBreakdownEmailContent | null {
  const fee = calculateAnnualManagementFee(input.monthlyRentalValue);
  if (!fee) return null;

  const monthlyRent = formatInr(input.monthlyRentalValue);
  const annualRent = formatInr(fee.annualRentalValue);
  const annualFee = formatInr(fee.annualManagementFee);
  const rate = `${MANAGEMENT_FEE_RATE_PERCENT}%`;
  const minimumNoteText = fee.minimumApplied ? MINIMUM_FEE_NOTE : "";
  const minimumNoteHtml = fee.minimumApplied ? HTML_MINIMUM_FEE_NOTE : "";

  const html = fillTemplate(stripTemplateDocumentation(PRICING_BREAKDOWN_HTML_TEMPLATE), {
    "Customer Name": escapeHtml(input.name),
    "Property Location Clause": locationClause(input.propertyLocation, true),
    "Monthly Rent": monthlyRent,
    "Annual Rent": annualRent,
    Rate: rate,
    "Minimum Fee Note": minimumNoteHtml,
    "Annual Fee": annualFee,
    "Logo URL": PRICING_BREAKDOWN_LOGO_URL,
  });

  const text = fillTemplate(PRICING_BREAKDOWN_TEXT_TEMPLATE, {
    "Customer Name": input.name,
    "Property Location Clause": locationClause(input.propertyLocation, false),
    "Monthly Rent": monthlyRent,
    "Annual Rent": annualRent,
    Rate: rate,
    "Minimum Fee Note": minimumNoteText,
    "Annual Fee": annualFee,
  });

  return {
    subject: PRICING_BREAKDOWN_EMAIL_SUBJECT,
    html,
    text,
  };
}

export function resendFromEmail(): string {
  const configured = process.env.RESEND_FROM_EMAIL?.trim();
  return configured || DEFAULT_RESEND_FROM_EMAIL;
}

export async function sendPricingBreakdownEmail(
  enquiry: WebsiteEnquiry,
): Promise<boolean> {
  if (!isCalculatorFormKind(enquiry.formKind)) {
    return false;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn(
      "Pricing breakdown email skipped: set RESEND_API_KEY to send visitor estimates.",
    );
    return false;
  }

  const monthlyRentalValue = parseMonthlyRentalValue(enquiry.monthlyRentalValue);
  if (monthlyRentalValue == null) {
    console.warn(
      "Pricing breakdown email skipped: monthly rental value is missing or invalid.",
    );
    return false;
  }

  const content = buildPricingBreakdownEmail({
    name: enquiry.name,
    propertyLocation: enquiry.propertyLocation,
    monthlyRentalValue,
  });
  if (!content) {
    console.warn(
      "Pricing breakdown email skipped: could not calculate the management fee.",
    );
    return false;
  }

  try {
    const response = await fetch(RESEND_EMAILS_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFromEmail(),
        to: [enquiry.email],
        reply_to: PRICING_BREAKDOWN_REPLY_TO,
        subject: content.subject,
        html: content.html,
        text: content.text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        "Pricing breakdown email could not be sent via Resend.",
        response.status,
        detail,
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("Pricing breakdown email could not be sent via Resend.", error);
    return false;
  }
}
