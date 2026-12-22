import "server-only";

import {
  enquiryToFormspreeFormData,
  isCalculatorFormKind,
  parseWebsiteEnquiry,
} from "@/lib/enquiries";
import {
  createEnquiryServiceClient,
  saveWebsiteEnquiry,
} from "@/lib/enquiry-store";
import { forwardEnquiryToFormspree } from "@/lib/formspree";
import { sendPricingBreakdownEmail } from "@/lib/pricing-breakdown-email";

export type HandleEnquiryResult = {
  status: number;
  body: { ok: boolean; error?: string };
};

export async function handleWebsiteEnquiry(
  formData: FormData,
): Promise<HandleEnquiryResult> {
  const parsed = parseWebsiteEnquiry(formData);

  if (!parsed.ok && parsed.spam) {
    // Pretend success so bots do not retry with a different payload.
    return { status: 200, body: { ok: true } };
  }

  if (!parsed.ok) {
    return { status: 400, body: { ok: false, error: parsed.error } };
  }

  const enquiry = parsed.enquiry;
  const supabase = createEnquiryServiceClient();

  const savePromise = (async () => {
    if (!supabase) {
      console.error(
        "Website enquiry could not be saved: set SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY.",
      );
      return false;
    }
    try {
      await saveWebsiteEnquiry(supabase, enquiry);
      return true;
    } catch (error) {
      console.error("Website enquiry could not be saved to Supabase.", error);
      return false;
    }
  })();

  const emailPromise = (async () => {
    try {
      return await forwardEnquiryToFormspree(enquiryToFormspreeFormData(enquiry));
    } catch (error) {
      console.error("Website enquiry could not be forwarded to Formspree.", error);
      return false;
    }
  })();

  const visitorEmailPromise = (async () => {
    if (!isCalculatorFormKind(enquiry.formKind)) {
      return false;
    }
    try {
      return await sendPricingBreakdownEmail(enquiry);
    } catch (error) {
      console.error("Pricing breakdown email could not be sent.", error);
      return false;
    }
  })();

  const [saved, emailed] = await Promise.all([
    savePromise,
    emailPromise,
    visitorEmailPromise,
  ]);

  if (emailed || saved) {
    return { status: 200, body: { ok: true } };
  }

  return {
    status: 502,
    body: { ok: false, error: "Form submission failed" },
  };
}
