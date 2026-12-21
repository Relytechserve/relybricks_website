import { NextResponse } from "next/server";
import { checkEnquiryRateLimit, enquiryClientKey } from "@/lib/enquiry-rate-limit";
import { isAllowedEnquiryOrigin } from "@/lib/enquiry-origin";
import { handleWebsiteEnquiry } from "@/lib/handle-enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAllowedEnquiryOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  if (!checkEnquiryRateLimit(enquiryClientKey(request))) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid form submission." },
      { status: 400 },
    );
  }

  const result = await handleWebsiteEnquiry(formData);
  return NextResponse.json(result.body, { status: result.status });
}
