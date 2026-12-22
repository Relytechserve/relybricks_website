export type TenantLoginPromoSlide = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  href: string;
};

export type TenantLoginAdvertBanner = {
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  href: string;
  sizeLabel: string;
};

/**
 * Swap these placeholder slides for live partner creatives and links.
 * Keep the same shape so the login slider does not need layout changes.
 */
export const TENANT_LOGIN_PROMO_SLIDES: TenantLoginPromoSlide[] = [
  {
    id: "partner-offers",
    eyebrow: "Partner Offers",
    title: "Move-in savings from trusted Chennai partners",
    body: "Home services, furnishings, and welcome offers for Relybricks tenants.",
    ctaLabel: "Ask about partner offers",
    href: "/contact",
  },
  {
    id: "move-in-services",
    eyebrow: "Move-in Services",
    title: "Settle in with cleaning, utilities, and handover support",
    body: "Cleaning, utility setup, and handover support so the first week in your new home is simpler.",
    ctaLabel: "See move-in support",
    href: "/tenant-management-chennai",
  },
  {
    id: "relybricks-updates",
    eyebrow: "Relybricks Updates",
    title: "Rent receipts, documents, and tenancy news in one portal",
    body: "Rent receipts, tenancy documents, and portal updates stay together here once you sign in.",
    ctaLabel: "Contact Relybricks",
    href: "/contact",
  },
];

export const TENANT_LOGIN_ADVERT_BANNER: TenantLoginAdvertBanner = {
  eyebrow: "Featured Partner Banner",
  title: "A dedicated slot for a featured tenant offer",
  body: "A reserved campaign space for a featured tenant offer from Relybricks and our partners.",
  ctaLabel: "Talk to Relybricks",
  href: "/contact",
  sizeLabel: "728×90 / Responsive Slot",
};
