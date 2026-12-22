import type { FaqItem } from "@/lib/home-faq";
import type { BreadcrumbItem } from "@/lib/jsonld";
import type { RelatedLinkItem } from "@/components/content/types";
import {
  HOME_CRUMB,
  NRI_PATH,
} from "@/content/aeo-shared";
import {
  GST_LABEL,
  MANAGEMENT_FEE_RATE_PERCENT,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  PROJECT_MANAGEMENT_FEE_RATE_PERCENT,
  formatInr,
} from "@/lib/pricing";

export const NRI_COUNTRY_SLUGS = ["uk", "usa", "uae", "singapore"] as const;

export type NriCountrySlug = (typeof NRI_COUNTRY_SLUGS)[number];

export const TAX_DISCLAIMER =
  "This is general information only, not tax, legal or accounting advice. Confirm your position with a qualified chartered accountant or tax advisor before you act.";

export const PRICING_CALCULATOR_ID = "pricing-calculator";

export type NriChallenge = {
  title: string;
  problem: string;
  solution: string;
  inclusions: readonly string[];
};

export type NriMicroMarket = {
  name: string;
  body: string;
};

export type NriCountryPage = {
  slug: NriCountrySlug;
  path: string;
  shortLabel: string;
  footerLabel: string;
  metadata: {
    title: string;
    description: string;
    path: string;
  };
  eyebrow: string;
  h1: string;
  opening: string;
  supporting: string;
  founderNote?: string;
  challengesTitle: string;
  challengesIntro: string;
  challenges: NriChallenge[];
  marketsTitle: string;
  marketsIntro: string;
  markets: NriMicroMarket[];
  taxTitle?: string;
  taxBody?: string;
  taxDisclaimer?: string;
  faqs: FaqItem[];
  faqTitle: string;
  related: RelatedLinkItem[];
  breadcrumbs: BreadcrumbItem[];
  service: {
    name: string;
    description: string;
    path: string;
    serviceType: string;
  };
  ctaHeading: string;
  ctaText: string;
  showWhatsApp: boolean;
};

const FEE_LINE = `${MANAGEMENT_FEE_RATE_PERCENT}% of annual rental value, minimum ${formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)}/year + ${GST_LABEL}`;

function countryPath(slug: NriCountrySlug): string {
  return `/nri-property-management-chennai-${slug}`;
}

function breadcrumbsFor(name: string, path: string): BreadcrumbItem[] {
  return [
    HOME_CRUMB,
    { name: "NRI Property Management", path: NRI_PATH },
    { name, path },
  ];
}

function relatedFor(
  slug: NriCountrySlug,
  extras: RelatedLinkItem[],
): RelatedLinkItem[] {
  const others = NRI_COUNTRY_NAV.filter((item) => item.slug !== slug).map(
    (item) => ({
      title: item.relatedTitle,
      description: item.relatedDescription,
      href: item.path,
    }),
  );

  return [
    ...others,
    {
      title: "NRI property management in Chennai",
      description: "The main page for owners who live abroad.",
      href: NRI_PATH,
    },
    {
      title: "Services and inclusions",
      description: "What the annual management fee covers.",
      href: "/services",
    },
    {
      title: "Property management cost in Chennai",
      description: "Fee examples, the calculator and what is billed separately.",
      href: "/property-management-cost-chennai",
    },
    {
      title: "Chennai rental yield calculator",
      description: "Estimate gross yield, net income and illustrative TDS cash flow.",
      href: "/chennai-nri-rental-yield-calculator",
    },
    {
      title: "Manage property from abroad",
      description: "A practical owner guide for documents, tenants and bills.",
      href: "/manage-property-in-chennai-from-abroad",
    },
    {
      title: "Contact RelyBricks",
      description: "Share the property address and whether anyone is living there now.",
      href: "/contact",
    },
    ...extras,
  ];
}

export const NRI_COUNTRY_NAV: {
  slug: NriCountrySlug;
  path: string;
  footerLabel: string;
  relatedTitle: string;
  relatedDescription: string;
}[] = [
  {
    slug: "uk",
    path: countryPath("uk"),
    footerLabel: "United Kingdom",
    relatedTitle: "NRI owners in the United Kingdom",
    relatedDescription: "Chennai property care for owners living in the UK.",
  },
  {
    slug: "usa",
    path: countryPath("usa"),
    footerLabel: "United States",
    relatedTitle: "NRI owners in the United States",
    relatedDescription: "Remote oversight across the US–India time gap.",
  },
  {
    slug: "uae",
    path: countryPath("uae"),
    footerLabel: "UAE & GCC",
    relatedTitle: "NRI owners in the UAE & GCC",
    relatedDescription: "Investor portfolios, handover and WhatsApp-friendly follow-up.",
  },
  {
    slug: "singapore",
    path: countryPath("singapore"),
    footerLabel: "Singapore",
    relatedTitle: "NRI owners in Singapore",
    relatedDescription: "Family homes, vacant-care and photo-documented repairs.",
  },
];

const UK_PATH = countryPath("uk");
const USA_PATH = countryPath("usa");
const UAE_PATH = countryPath("uae");
const SINGAPORE_PATH = countryPath("singapore");

const ukPage: NriCountryPage = {
  slug: "uk",
  path: UK_PATH,
  shortLabel: "United Kingdom",
  footerLabel: "United Kingdom",
  metadata: {
    title: "NRI Property Management in Chennai from the UK | RelyBricks",
    description:
      "UK-based owners: RelyBricks manages Chennai homes with inspections, digital reports and one local team. 12% of annual rental value, minimum ₹21,000/year + applicable GST.",
    path: UK_PATH,
  },
  eyebrow: "United Kingdom · Chennai homes",
  h1: "Chennai property management for owners living in the UK",
  opening:
    "If you live in the United Kingdom and still own a home in Chennai, RelyBricks can be the team on the ground. You get scheduled inspections, photo and video reports, tenant and bill coordination, and one accountable contact — without asking aging parents or relatives to run vendors. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the fee calculator on this page, call +91 99520 04948, or email info@relybricks.com. Updates are written so you can review them around a UK working day.",
  founderNote:
    "RelyBricks was founded by homeowners who moved abroad. The founder is UK-based and built the company to serve Chennai property owners reliably, with local operations and digital reporting rather than informal favours from family.",
  challengesTitle: "What UK-based owners usually struggle with",
  challengesIntro:
    "Distance, family load and uneven local advice are the usual problems. Each point below maps to work already included in the RelyBricks management fee.",
  challenges: [
    {
      title: "Aging parents should not run the property",
      problem:
        "Many UK owners still have parents or relatives in Chennai who get the tenant’s call, the plumber’s visit and the society notice. That is a poor use of their time and a weak control system.",
      solution:
        "RelyBricks takes tenant communication, maintenance coordination and owner reporting. Family can stay informed if you want; they should not have to chase vendors.",
      inclusions: [
        "Tenant communication",
        "Maintenance coordination",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Broker trust is hard to judge from London",
      problem:
        "A phone promise from a broker is difficult to verify when you are in the UK. Owners need screening, a written agreement trail and photos after visits.",
      solution:
        "Tenant sourcing, screening and onboarding, rental agreement coordination and photo or video reporting sit with one Chennai team. You approve decisions that need the owner.",
      inclusions: [
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Rental agreement coordination",
        "Photo and video reporting",
      ],
    },
    {
      title: "UK hours need written updates, not late-night calls",
      problem:
        "GMT and BST do not line up with every Chennai vendor. UK owners in the NHS, technology and other professions usually need a record they can read after work.",
      solution:
        "Scheduled inspections, photo and video reporting, and structured owner updates let you review the property without depending on a live call.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Vacant or parental homes still need local eyes",
      problem:
        "A locked flat in Chennai still collects dust, leaks and unpaid bills. Flying in from the UK for every small issue is expensive and slow.",
      solution:
        "Vacant-property oversight, utility and tax payment coordination, and urgent issue coordination keep the home watched between visits you cannot make.",
      inclusions: [
        "Vacant-property oversight",
        "Utility bill coordination",
        "Property tax and payment coordination",
        "Urgent property issue coordination",
      ],
    },
  ],
  marketsTitle: "Chennai neighbourhoods UK owners often ask about",
  marketsIntro:
    "UK owners commonly hold family homes and longer-held flats rather than a single investor cluster. RelyBricks manages homes across these Chennai micro-markets.",
  markets: [
    {
      name: "Adyar & Thiruvanmiyur",
      body: "Established family homes and apartments. Useful when parents still live nearby and you want professional oversight without adding to their load.",
    },
    {
      name: "Anna Nagar & Mogappair",
      body: "Owner-occupied and tenanted homes in planned neighbourhoods, often held while the family is in the UK for work or study.",
    },
    {
      name: "OMR",
      body: "IT-corridor apartments that need tenant turnover, inspections and society coordination while you are overseas.",
    },
    {
      name: "ECR",
      body: "Coastal homes and villas where vacancy, weather exposure and vendor access need a local visit, not a remote guess.",
    },
    {
      name: "Velachery & Madipakkam",
      body: "Busy residential pockets with tenanted flats. Day-to-day tenant and maintenance follow-up stays with the Chennai team.",
    },
    {
      name: "Pallavaram & Tambaram",
      body: "South-Chennai homes along the GST Road belt, including properties held by families who later moved to the UK.",
    },
    {
      name: "Medavakkam & Pallikaranai",
      body: "Growing residential catchments where inspections, bills and vacant-home checks matter between tenancies.",
    },
    {
      name: "Porur & Valasaravakkam",
      body: "West-Chennai apartments and independent houses that still need a named local contact while you live in Britain.",
    },
  ],
  taxTitle: "HMRC, Self Assessment and the UK–India DTAA",
  taxBody:
    "UK residents who receive Indian rent often need to think about HMRC Self Assessment and the UK–India Double Taxation Avoidance Agreement. RelyBricks can coordinate Indian property tax payments and keep rental records organised for your adviser. RelyBricks does not prepare UK tax returns or give DTAA advice.",
  taxDisclaimer:
    "This is general information only, not tax, legal or accounting advice. HMRC Self Assessment, the UK–India DTAA and powers of attorney depend on your facts. Confirm your position with a qualified chartered accountant or tax advisor before you act.",
  faqs: [
    {
      question:
        "Can RelyBricks manage my Chennai property while I live in the United Kingdom?",
      answer:
        "Yes. The Chennai team handles on-ground work — tenants, inspections, maintenance coordination, bills and reporting — so you can stay in the UK. You approve decisions that need the owner.",
    },
    {
      question:
        "Will my parents in Chennai still have to deal with tenants and repairs?",
      answer:
        "No. Day-to-day tenant calls and vendor follow-up sit with RelyBricks. Family can be copied if you want; they should not have to run the property.",
    },
    {
      question:
        "How will I get updates if I work UK hours?",
      answer:
        "Through scheduled inspections, photo and video reports, and written owner updates you can read around a UK working day. Most issues are acknowledged within 24 hours — that is acknowledgement, not a guaranteed repair time.",
    },
    {
      question:
        "Does RelyBricks file my HMRC Self Assessment or advise on the UK–India DTAA?",
      answer:
        "No. RelyBricks manages the Chennai property and can coordinate Indian property tax payments. UK tax, Self Assessment and DTAA questions belong with a qualified tax advisor. This page is general information only.",
    },
    {
      question: "How is the management fee calculated for a UK-based owner?",
      answer: `The same public fee applies: ${FEE_LINE}. There are no Basic, Gold or Premium tiers. Use the calculator on this page for an estimate. Major works are coordinated at ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}, and vendor costs are separate.`,
    },
    {
      question: "Can we start if I cannot fly in from the UK?",
      answer:
        "Yes. Onboarding includes reviewing documents and visiting the property even if you cannot attend. Call +91 99520 04948 or send the address through the calculator or contact form.",
    },
  ],
  faqTitle: "Questions from owners in the United Kingdom",
  related: [],
  breadcrumbs: breadcrumbsFor("NRI Property Management from the UK", UK_PATH),
  service: {
    name: "Property management in Chennai for owners living in the United Kingdom",
    description:
      "On-ground property management in Chennai for UK-based owners, covering tenanted and vacant homes with inspections, reporting, repairs and bills.",
    path: UK_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Living in the UK and need a Chennai team?",
  ctaText:
    "Share whether the home is tenanted or vacant. You will get one local contact and a written plan — without asking family to run the property.",
  showWhatsApp: false,
};

const usaPage: NriCountryPage = {
  slug: "usa",
  path: USA_PATH,
  shortLabel: "United States",
  footerLabel: "United States",
  metadata: {
    title: "NRI Property Management in Chennai from the USA | RelyBricks",
    description:
      "US-based owners: RelyBricks manages Chennai homes across the time-zone gap with documented inspections and one local team. 12% of annual rental value, minimum ₹21,000/year + applicable GST.",
    path: USA_PATH,
  },
  eyebrow: "United States · Chennai homes",
  h1: "Manage a Chennai home from the United States without living on India time",
  opening:
    "The United States is typically 10.5 to 13.5 hours behind Chennai, depending on the coast and daylight saving. RelyBricks closes that gap with documented inspections, photo and video reports, and one Chennai team that handles tenants, vendors and bills while you are at work or asleep. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Estimate the fee on this page, then send the property location. Call +91 99520 04948 or email info@relybricks.com if you prefer to talk first.",
  challengesTitle: "What US-based owners usually struggle with",
  challengesIntro:
    "The time-zone gap, higher-value homes and scattered accountability are the usual issues. Each solution maps to inclusions in the annual management fee.",
  challenges: [
    {
      title: "A 10.5–13.5 hour gap breaks live coordination",
      problem:
        "When Chennai vendors are working, many US owners are asleep or in meetings. Waiting for a live call delays repairs and leaves no record.",
      solution:
        "RelyBricks uses scheduled inspections, photo and video reporting, and written owner updates so you can review the property asynchronously.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Higher-value homes need a named operator",
      problem:
        "OMR, ECR, Adyar and Anna Nagar homes often carry higher rents, society rules and more expensive repairs. Informal help from friends does not scale.",
      solution:
        "One team covers tenant communication, rent follow-up, maintenance coordination and association payments. You remain the decision-maker.",
      inclusions: [
        "Tenant communication",
        "Rent collection and follow-up",
        "Maintenance coordination",
        "Association and community payment coordination",
      ],
    },
    {
      title: "Too many people, no single owner of the problem",
      problem:
        "A US owner can end up with a broker, a neighbour, a parent and a WhatsApp group — and still not know who is accountable.",
      solution:
        "RelyBricks is the single Chennai point of contact for tenants, vendors, bills and reporting. Urgent issues are coordinated locally and reported back to you.",
      inclusions: [
        "Urgent property issue coordination",
        "Owner communication and reporting",
        "Tenant communication",
      ],
    },
    {
      title: "US reporting and Indian rent paperwork get mixed together",
      problem:
        "Owners in the United States often hear about IRS reporting, FBAR, NRI TDS and Forms 15CA and 15CB in the same conversation as property care. Those are different jobs.",
      solution:
        "RelyBricks keeps rental, inspection and payment records for the property. Tax filings stay with your CA or CPA. See the note below.",
      inclusions: [
        "Rent collection and follow-up",
        "Property tax and payment coordination",
        "Owner communication and reporting",
      ],
    },
  ],
  marketsTitle: "Chennai micro-markets US owners often hold",
  marketsIntro:
    "US-based owners frequently hold higher-value or IT-corridor homes and need remote control rather than a weekend visit. RelyBricks manages property across these areas.",
  markets: [
    {
      name: "OMR",
      body: "A common hold for US-based professionals: tenanted apartments that need screening, rent follow-up and inspection reports across the time gap.",
    },
    {
      name: "ECR",
      body: "Villas and coastal homes where vacancy, weather and vendor access need a local visit and photo record.",
    },
    {
      name: "Adyar & Thiruvanmiyur",
      body: "Established south-Chennai homes, including family property retained after a move to the United States.",
    },
    {
      name: "Anna Nagar & Mogappair",
      body: "Planned neighbourhoods with independent houses and apartments that still need bills, society dues and maintenance followed through.",
    },
    {
      name: "Velachery & Madipakkam",
      body: "Tenanted residential stock where a single local contact matters more than another informal WhatsApp group.",
    },
    {
      name: "Pallavaram & Tambaram",
      body: "South-Chennai homes that US owners often cannot inspect in person between trips to India.",
    },
    {
      name: "Medavakkam & Pallikaranai",
      body: "Apartments and independent houses where vacant periods and monsoon checks need someone on the ground.",
    },
    {
      name: "Porur & Valasaravakkam",
      body: "West-Chennai homes held by owners working on the US west or east coast, managed with written updates.",
    },
  ],
  taxTitle: "IRS, FBAR, NRI TDS and Forms 15CA / 15CB",
  taxBody:
    "US persons with Indian rental income often need to understand IRS reporting, FBAR and Indian withholding. Rent paid to a non-resident is commonly discussed alongside 30% NRI TDS and Forms 15CA and 15CB. RelyBricks does not prepare US or Indian tax filings. Confirm rates, certificates and reporting with your CA or CPA.",
  taxDisclaimer:
    "This is general information only, not tax, legal or accounting advice. IRS reporting, FBAR, NRI TDS and Forms 15CA/15CB depend on your facts. Confirm your position with a qualified CA, CPA or tax advisor before you act.",
  faqs: [
    {
      question:
        "How does RelyBricks work with the 10.5–13.5 hour US–India time difference?",
      answer:
        "The Chennai team inspects, coordinates vendors and writes the update. You review photos, videos and reports when it suits your US day, instead of waiting on a live call.",
    },
    {
      question:
        "Can you manage a higher-value home in OMR, ECR, Adyar or Anna Nagar while I live in the US?",
      answer:
        "Yes. RelyBricks manages apartments, villas and bungalows in Chennai, including those neighbourhoods. Tenanted and vacant homes follow the agreed scope. Plots and land are quoted separately.",
    },
    {
      question:
        "Do you advise on IRS reporting, FBAR, 30% NRI TDS or Form 15CA and 15CB?",
      answer:
        "No. RelyBricks can keep property and rent records and coordinate Indian property tax payments. IRS, FBAR, TDS and Form 15CA/15CB questions belong with a qualified CA or CPA. This page is general information only.",
    },
    {
      question: "Who is my single point of contact?",
      answer:
        "The RelyBricks Chennai team. Tenants and vendors reach that team. You are involved when a decision needs the owner. Call +91 99520 04948 or email info@relybricks.com.",
    },
    {
      question:
        "What if a tenant reports a leak while I am asleep in the United States?",
      answer:
        "RelyBricks coordinates urgent property issues with local vendors and updates you. Most issues are acknowledged within 24 hours — that is acknowledgement, not a guaranteed repair time.",
    },
    {
      question: "How do I get a fee estimate from the United States?",
      answer: `Enter the monthly rental value in the calculator on this page. The public fee is ${FEE_LINE}. You can then request a written breakdown.`,
    },
  ],
  faqTitle: "Questions from owners in the United States",
  related: [],
  breadcrumbs: breadcrumbsFor("NRI Property Management from the USA", USA_PATH),
  service: {
    name: "Property management in Chennai for owners living in the United States",
    description:
      "On-ground property management in Chennai for US-based owners, with documented inspections, reporting and one local team across the time-zone gap.",
    path: USA_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "In the US and need one accountable team in Chennai?",
  ctaText:
    "Share the property type and whether it is occupied. RelyBricks will propose a written plan you can review on your own schedule.",
  showWhatsApp: false,
};

const uaePage: NriCountryPage = {
  slug: "uae",
  path: UAE_PATH,
  shortLabel: "UAE & GCC",
  footerLabel: "UAE & GCC",
  metadata: {
    title: "NRI Property Management in Chennai from the UAE & GCC | RelyBricks",
    description:
      "UAE and GCC investors: RelyBricks manages Chennai flats and portfolios with tenant care, handover support and GST-invoiced billing. 12% of annual rental value, minimum ₹21,000/year + applicable GST.",
    path: UAE_PATH,
  },
  eyebrow: "UAE & GCC · Chennai homes",
  h1: "Chennai property management for investors living in the UAE and GCC",
  opening:
    "Owners in the UAE and wider GCC often hold one Chennai flat or a small portfolio across OMR, Pallavaram, Tambaram, Velachery and Medavakkam. RelyBricks provides one local team for tenant sourcing, vacancy, inspections, handover snagging support and GST-invoiced billing. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "WhatsApp or call +91 99520 04948 for a quick callback, or use the calculator on this page. Email: info@relybricks.com.",
  challengesTitle: "What UAE and GCC owners usually struggle with",
  challengesIntro:
    "Investor portfolios, vacancy and handover quality are the usual pressure points. Each solution maps to the published management inclusions.",
  challenges: [
    {
      title: "One flat or several — still one operating rhythm",
      problem:
        "GCC investors often hold more than one Chennai unit, sometimes with different tenants and society rules. Separate brokers for each flat create gaps.",
      solution:
        "RelyBricks can manage each home under the same inclusions: tenant lifecycle, inspections, bills and reporting, with one accountable team.",
      inclusions: [
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Scheduled property inspections",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Tenant churn and empty months",
      problem:
        "A vacant month on a GST Road or OMR flat is lost rent. Slow move-out, weak screening or delayed listing makes it worse.",
      solution:
        "Move-out coordination, tenant sourcing, screening and vacant-property oversight keep the next tenancy moving without you flying in for every handover.",
      inclusions: [
        "Move-out coordination",
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Vacant-property oversight",
        "Renewal coordination",
      ],
    },
    {
      title: "Builder handover and snagging from abroad",
      problem:
        "New or recently handed-over flats often have snags. Approving them from Dubai or another GCC city without photos is guesswork.",
      solution:
        "RelyBricks can inspect, photograph issues and coordinate agreed works. Project management for major works is 15% of project value + applicable GST, separate from the annual fee.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Maintenance coordination",
      ],
    },
    {
      title: "Need a fast callback, plus a proper GST invoice",
      problem:
        "GCC owners often want a WhatsApp-speed reply, then a clean invoice trail. Informal cash arrangements make both harder.",
      solution:
        "Call or WhatsApp +91 99520 04948 for a callback. Management is billed at the published fee with applicable GST. Vendor costs stay separate and visible.",
      inclusions: [
        "Owner communication and reporting",
        "Utility bill coordination",
        "Association and community payment coordination",
      ],
    },
  ],
  marketsTitle: "Chennai micro-markets UAE and GCC investors often hold",
  marketsIntro:
    "GCC owners frequently look at rental yield and commute corridors, including OMR and the GST Road belt, as well as established neighbourhoods.",
  markets: [
    {
      name: "OMR",
      body: "A core investor corridor. Tenant sourcing, inspections and vacancy control matter between leases.",
    },
    {
      name: "Pallavaram & Tambaram",
      body: "GST Road catchments popular with investors. Handover, snagging and tenant churn need a local team.",
    },
    {
      name: "Velachery & Madipakkam",
      body: "Dense rental demand. Screening, rent follow-up and maintenance coordination keep units occupied and reported.",
    },
    {
      name: "Medavakkam & Pallikaranai",
      body: "South-Chennai growth pockets where vacant-home checks and society payments should not wait for your next India trip.",
    },
    {
      name: "Adyar & Thiruvanmiyur",
      body: "Established homes some GCC families retain alongside newer investor flats.",
    },
    {
      name: "Anna Nagar & Mogappair",
      body: "North-west Chennai homes that still need the same inspection and billing discipline as a yield-focused flat.",
    },
    {
      name: "ECR",
      body: "Coastal property where vacancy and weather exposure need scheduled visits, not a neighbour’s glance.",
    },
    {
      name: "Porur & Valasaravakkam",
      body: "West-Chennai stock held by GCC-based owners who want one reporting line for every unit.",
    },
  ],
  taxTitle: "Tax, TDS and paperwork while you live in the GCC",
  taxBody:
    "UAE and GCC residents who receive Indian rent may still have Indian TDS, DTAA or filing questions, depending on residence and facts. RelyBricks does not give tax advice. Ask a qualified chartered accountant before you rely on any rate or form.",
  taxDisclaimer:
    "This is general information only, not tax, legal or accounting advice. Indian TDS, DTAA relief and filing duties for GCC residents depend on your facts. Confirm your position with a qualified chartered accountant or tax advisor before you act.",
  faqs: [
    {
      question:
        "Can RelyBricks manage more than one Chennai flat for an owner in the UAE or GCC?",
      answer:
        "Yes. Each home can be managed under the same end-to-end service: tenants, inspections, bills, maintenance coordination and reporting. Share the list of properties and whether each is tenanted or vacant.",
    },
    {
      question: "How do you reduce vacancy and tenant churn?",
      answer:
        "Through tenant sourcing, screening, renewal coordination, move-out checks and vacant-property oversight. Occupancy is never guaranteed; the work is to keep the process moving and documented.",
    },
    {
      question: "Can you supervise builder handover and snagging?",
      answer:
        "RelyBricks can inspect, photograph snags and coordinate agreed works. Major works are project-managed at 15% of project value + applicable GST. Vendor costs are separate from the annual management fee.",
    },
    {
      question: "Can I WhatsApp for a quick callback from the UAE or GCC?",
      answer:
        "Yes. WhatsApp or call +91 99520 04948. You can also request a written fee breakdown from the calculator on this page.",
    },
    {
      question: "How does billing work?",
      answer: `Management is ${FEE_LINE}. RelyBricks issues GST-applicable invoices for its fees. Vendor labour, materials, utilities and statutory charges are separate.`,
    },
    {
      question:
        "Do you handle Indian TDS or UAE tax filings for rental income?",
      answer:
        "No. RelyBricks manages the property and can coordinate Indian property tax payments. TDS, DTAA and filing questions belong with a qualified chartered accountant or tax advisor. This page is general information only.",
    },
  ],
  faqTitle: "Questions from owners in the UAE and GCC",
  related: [],
  breadcrumbs: breadcrumbsFor("NRI Property Management from the UAE & GCC", UAE_PATH),
  service: {
    name: "Property management in Chennai for owners living in the UAE and GCC",
    description:
      "On-ground property management in Chennai for UAE and GCC owners, including investor flats, vacancy control, inspections and reporting.",
    path: UAE_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Investing from the UAE or GCC?",
  ctaText:
    "Send the unit list and whether each home is tenanted. RelyBricks will reply with a written scope — WhatsApp is welcome.",
  showWhatsApp: true,
};

const singaporePage: NriCountryPage = {
  slug: "singapore",
  path: SINGAPORE_PATH,
  shortLabel: "Singapore",
  footerLabel: "Singapore",
  metadata: {
    title: "NRI Property Management in Chennai from Singapore | RelyBricks",
    description:
      "Singapore-based owners: RelyBricks cares for inherited and family homes in Chennai with monsoon inspections, vetted vendors and photo-documented quotes. 12% of annual rental value, minimum ₹21,000/year + applicable GST.",
    path: SINGAPORE_PATH,
  },
  eyebrow: "Singapore · Chennai homes",
  h1: "Look after a Chennai family home from Singapore without flying down for every repair",
  opening:
    "Many Singapore-based owners hold inherited or family homes in Adyar, Thiruvanmiyur and Anna Nagar — sometimes vacant, sometimes tenanted. RelyBricks provides vacant-home inspections, humidity and leak checks, vetted local vendors with photo-documented quotes, and digital reporting so you can oversee the property from Singapore. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the calculator on this page, call +91 99520 04948, or email info@relybricks.com with the address and whether the home is occupied.",
  challengesTitle: "What Singapore-based owners usually struggle with",
  challengesIntro:
    "Family homes, monsoon risk and the cost of flying in for repairs are the usual issues. Each solution maps to published management inclusions.",
  challenges: [
    {
      title: "Inherited and family homes need a professional custodian",
      problem:
        "A house in Adyar, Thiruvanmiyur or Anna Nagar may have been in the family for years. Relatives should not have to become unpaid facility managers after you settle in Singapore.",
      solution:
        "RelyBricks takes inspections, bills, tenant or vacancy care and owner reporting. Family can stay informed without running vendors.",
      inclusions: [
        "Scheduled property inspections",
        "Utility bill coordination",
        "Property tax and payment coordination",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Vacant homes, monsoon, humidity and leaks",
      problem:
        "Chennai humidity and monsoon rain punish a locked house. A slow leak or blocked drain can sit unseen until the next family visit.",
      solution:
        "Vacant-property oversight and scheduled inspections with photos give you a record of condition, then maintenance coordination if work is needed.",
      inclusions: [
        "Vacant-property oversight",
        "Scheduled property inspections",
        "Photo and video reporting",
        "Maintenance coordination",
        "Urgent property issue coordination",
      ],
    },
    {
      title: "Vendor quotes you can trust from Singapore",
      problem:
        "Approving a repair from Singapore is hard if the only evidence is a verbal estimate. Owners need a named vendor path and photos.",
      solution:
        "RelyBricks coordinates verified vendors, shares photo-documented quotes where a visit is made, and waits for your approval on work that needs a decision.",
      inclusions: [
        "Maintenance coordination",
        "Photo and video reporting",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Flying down for every repair is not a plan",
      problem:
        "A short trip from Singapore for a plumber or society meeting is expensive. Digital oversight only works if someone local actually visits.",
      solution:
        "The Chennai team visits, reports and follows up. You review the record from Singapore and fly in when you choose, not for every snag.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Urgent property issue coordination",
        "Owner communication and reporting",
      ],
    },
  ],
  marketsTitle: "Chennai micro-markets Singapore owners often hold",
  marketsIntro:
    "Singapore-based owners frequently retain older family neighbourhoods, and some also hold newer apartments. RelyBricks manages homes across these areas.",
  markets: [
    {
      name: "Adyar & Thiruvanmiyur",
      body: "The homes Singapore families most often describe: inherited houses and older apartments that need monsoon checks and a named local team.",
    },
    {
      name: "Anna Nagar & Mogappair",
      body: "Family houses and flats retained after a move to Singapore, often with parents or tenants still connected to the neighbourhood.",
    },
    {
      name: "OMR",
      body: "Newer apartments that still need inspections, tenant care and society coordination while you live in Singapore.",
    },
    {
      name: "ECR",
      body: "Coastal homes where salt air, vacancy and weather make scheduled visits more useful than an annual family trip.",
    },
    {
      name: "Velachery & Madipakkam",
      body: "Tenanted flats where day-to-day issues should reach RelyBricks, not a relative after work.",
    },
    {
      name: "Pallavaram & Tambaram",
      body: "South-Chennai homes that benefit from the same vacant-care and billing follow-up as a central family house.",
    },
    {
      name: "Medavakkam & Pallikaranai",
      body: "Residential pockets where humidity, drainage and vacant periods need someone who will actually enter the property.",
    },
    {
      name: "Porur & Valasaravakkam",
      body: "West-Chennai homes held by Singapore-based owners who want photo reports instead of informal updates.",
    },
  ],
  taxTitle: "Tax and paperwork for Singapore-based owners",
  taxBody:
    "If you live in Singapore and receive Indian rent, you may have questions about Indian TDS, DTAA relief or reporting in Singapore. RelyBricks does not provide tax advice. Confirm your position with a qualified chartered accountant or tax advisor.",
  taxDisclaimer:
    "This is general information only, not tax, legal or accounting advice. Indian TDS, DTAA relief and Singapore reporting depend on your facts. Confirm your position with a qualified chartered accountant or tax advisor before you act.",
  faqs: [
    {
      question:
        "Can RelyBricks look after an inherited family home in Adyar, Thiruvanmiyur or Anna Nagar?",
      answer:
        "Yes. RelyBricks manages apartments, villas and bungalows in Chennai, including those neighbourhoods. Tell us whether the home is tenanted, vacant or used by family.",
    },
    {
      question:
        "How do vacant-home inspections help during monsoon and humidity?",
      answer:
        "Scheduled visits with photos can pick up leaks, damp, pests and security issues while the house is locked. Frequency follows the agreed scope. Repairs are quoted separately and need your approval when required.",
    },
    {
      question: "How do vendor quotes work if I cannot fly down from Singapore?",
      answer:
        "RelyBricks coordinates verified vendors and shares photo or video evidence where a visit is made. You approve work that needs an owner decision. Vendor costs are separate from the management fee.",
    },
    {
      question: "Do relatives in Chennai need to approve every repair?",
      answer:
        "No. You remain the owner decision-maker. Family can be updated if you want. Day-to-day vendor coordination sits with RelyBricks.",
    },
    {
      question: "How will I see what is happening from Singapore?",
      answer:
        "Through inspection visits, photo and video reporting, and one Chennai contact. Most issues are acknowledged within 24 hours — that is acknowledgement, not a guaranteed repair time.",
    },
    {
      question: "How is pricing calculated?",
      answer: `The public fee is ${FEE_LINE}. For a vacant home, use the expected monthly rental value in the calculator. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
  ],
  faqTitle: "Questions from owners in Singapore",
  related: [],
  breadcrumbs: breadcrumbsFor("NRI Property Management from Singapore", SINGAPORE_PATH),
  service: {
    name: "Property management in Chennai for owners living in Singapore",
    description:
      "On-ground property management in Chennai for Singapore-based owners, including family homes, vacant-care inspections and photo-documented repairs.",
    path: SINGAPORE_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "In Singapore and holding a Chennai family home?",
  ctaText:
    "Share the address and whether anyone is living there. RelyBricks will propose a written care plan you can review without flying down first.",
  showWhatsApp: false,
};

ukPage.related = relatedFor("uk", [
  {
    title: "About RelyBricks",
    description: "Founded by homeowners who moved abroad.",
    href: "/aboutus",
  },
]);
usaPage.related = relatedFor("usa", [
  {
    title: "Tenant management in Chennai",
    description: "Sourcing, screening, rent collection and renewals.",
    href: "/tenant-management-chennai",
  },
]);
uaePage.related = relatedFor("uae", [
  {
    title: "Tenant management in Chennai",
    description: "Sourcing, screening, rent collection and renewals.",
    href: "/tenant-management-chennai",
  },
]);
singaporePage.related = relatedFor("singapore", [
  {
    title: "About RelyBricks",
    description: "Founded by homeowners who moved abroad.",
    href: "/aboutus",
  },
]);

export const NRI_COUNTRY_PAGES: Record<NriCountrySlug, NriCountryPage> = {
  uk: ukPage,
  usa: usaPage,
  uae: uaePage,
  singapore: singaporePage,
};

export function getNriCountryPage(slug: string): NriCountryPage | undefined {
  if ((NRI_COUNTRY_SLUGS as readonly string[]).includes(slug)) {
    return NRI_COUNTRY_PAGES[slug as NriCountrySlug];
  }
  return undefined;
}

export const NRI_COUNTRY_PATHS = NRI_COUNTRY_NAV.map((item) => item.path);
