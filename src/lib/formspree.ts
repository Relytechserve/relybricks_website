import "server-only";

export const FORMSPREE_ENDPOINT = "https://formspree.io/f/xpqjgewz";

const FORMSPREE_REFERER = "https://relybricks.com/contact";

export async function forwardEnquiryToFormspree(formData: FormData): Promise<boolean> {
  const res = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    body: formData,
    headers: {
      Accept: "application/json",
      Referer: FORMSPREE_REFERER,
    },
  });

  return res.ok;
}
