export type WebsiteEnquirySubmitOptions = {
  subject?: string;
};

export async function submitWebsiteEnquiry(
  formData: FormData,
  options: WebsiteEnquirySubmitOptions = {},
): Promise<void> {
  if (options.subject) {
    formData.set("_subject", options.subject);
  }

  const res = await fetch("/api/enquiries", {
    method: "POST",
    body: formData,
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error("Form submission failed");
  }
}
