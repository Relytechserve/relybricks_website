import type { FaqItem } from "@/lib/home-faq";
import type { BreadcrumbItem } from "@/lib/jsonld";
import type { RelatedLinkItem } from "@/components/content/types";
import { HOME_CRUMB, HUB_CRUMB, HUB_PATH, NRI_PATH } from "@/content/aeo-shared";
import { NRI_COUNTRY_NAV } from "@/data/nri-countries";
import {
  GST_LABEL,
  MANAGEMENT_FEE_RATE_PERCENT,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  PROJECT_MANAGEMENT_FEE_RATE_PERCENT,
  calculateAnnualManagementFee,
  formatInr,
} from "@/lib/pricing";

export const CHENNAI_CORRIDOR_SLUGS = [
  "omr",
  "adyar",
  "velachery",
  "anna-nagar",
  "ecr",
  "porur",
  "tambaram",
  "medavakkam",
] as const;

export type ChennaiCorridorSlug = (typeof CHENNAI_CORRIDOR_SLUGS)[number];

export const PRICING_CALCULATOR_ID = "pricing-calculator";

export const RENT_BENCHMARK_ATTRIBUTION =
  "2026 Chennai median rent estimates — source: vaadagai.homes, Dec 2026, n=529; actual rent varies by building, furnishing, and condition";

export type CorridorLocality = {
  name: string;
  body: string;
};

export type CorridorChallenge = {
  title: string;
  problem: string;
  solution: string;
  inclusions: readonly string[];
};

export type CorridorRentBenchmark = {
  twoBhkMonthly: number;
  threeBhkMonthly: number;
};

export type ChennaiCorridorPage = {
  slug: ChennaiCorridorSlug;
  path: string;
  shortLabel: string;
  hubTitle: string;
  hubDescription: string;
  metadata: {
    title: string;
    description: string;
    path: string;
  };
  eyebrow: string;
  h1: string;
  opening: string;
  supporting: string;
  localitiesTitle: string;
  localitiesIntro: string;
  localities: CorridorLocality[];
  propertyTypesTitle: string;
  propertyTypes: string[];
  ownerProfileTitle: string;
  ownerProfile: string;
  upkeepTitle: string;
  upkeepIntro: string;
  challenges: CorridorChallenge[];
  rent: CorridorRentBenchmark;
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
  neighborSlugs: ChennaiCorridorSlug[];
};

const FEE_LINE = `${MANAGEMENT_FEE_RATE_PERCENT}% of annual rental value, minimum ${formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)}/year + ${GST_LABEL}`;

function corridorPath(slug: ChennaiCorridorSlug): string {
  return `/property-management-${slug}-chennai`;
}

function breadcrumbsFor(name: string, path: string): BreadcrumbItem[] {
  return [HOME_CRUMB, HUB_CRUMB, { name, path }];
}

export function corridorFeeForMonthlyRent(monthlyRent: number) {
  const result = calculateAnnualManagementFee(monthlyRent);
  if (!result) {
    throw new Error(`Invalid corridor rent benchmark: ${monthlyRent}`);
  }
  return result;
}

export const CHENNAI_CORRIDOR_NAV: {
  slug: ChennaiCorridorSlug;
  path: string;
  hubTitle: string;
  hubDescription: string;
  relatedTitle: string;
  relatedDescription: string;
}[] = [
  {
    slug: "omr",
    path: corridorPath("omr"),
    hubTitle: "OMR",
    hubDescription:
      "Thoraipakkam, Perungudi and Sholinganallur apartments on the IT corridor.",
    relatedTitle: "Property management on OMR",
    relatedDescription:
      "IT-corridor apartments from Perungudi to Sholinganallur and beyond.",
  },
  {
    slug: "adyar",
    path: corridorPath("adyar"),
    hubTitle: "Adyar & Thiruvanmiyur",
    hubDescription:
      "Family and inherited flats in established south-Chennai neighbourhoods.",
    relatedTitle: "Property management in Adyar",
    relatedDescription:
      "Family and inherited flats in Adyar and Thiruvanmiyur.",
  },
  {
    slug: "velachery",
    path: corridorPath("velachery"),
    hubTitle: "Velachery & Madipakkam",
    hubDescription:
      "High-demand rental pockets where monsoon drainage checks matter.",
    relatedTitle: "Property management in Velachery",
    relatedDescription:
      "Tenanted flats in Velachery and Madipakkam, including monsoon checks.",
  },
  {
    slug: "anna-nagar",
    path: corridorPath("anna-nagar"),
    hubTitle: "Anna Nagar & Mogappair",
    hubDescription:
      "Planned residential pockets with long-held family and rental homes.",
    relatedTitle: "Property management in Anna Nagar",
    relatedDescription:
      "Family and rental homes in Anna Nagar and Mogappair.",
  },
  {
    slug: "ecr",
    path: corridorPath("ecr"),
    hubTitle: "ECR",
    hubDescription:
      "Neelankarai, Palavakkam and Injambakkam villas and gated homes.",
    relatedTitle: "Property management on ECR",
    relatedDescription:
      "Coastal villas and gated homes from Neelankarai to Injambakkam.",
  },
  {
    slug: "porur",
    path: corridorPath("porur"),
    hubTitle: "Porur & Valasaravakkam",
    hubDescription:
      "West-Chennai apartments serving the DLF and IT-park catchment.",
    relatedTitle: "Property management in Porur",
    relatedDescription:
      "West-Chennai flats in Porur and Valasaravakkam.",
  },
  {
    slug: "tambaram",
    path: corridorPath("tambaram"),
    hubTitle: "Pallavaram & Tambaram",
    hubDescription:
      "GST Road investor flats from Pallavaram through Chromepet to Tambaram.",
    relatedTitle: "Property management in Tambaram",
    relatedDescription:
      "GST Road flats in Pallavaram, Chromepet and Tambaram.",
  },
  {
    slug: "medavakkam",
    path: corridorPath("medavakkam"),
    hubTitle: "Medavakkam & Pallikaranai",
    hubDescription:
      "Mid-segment gated communities south of Velachery and west of OMR.",
    relatedTitle: "Property management in Medavakkam",
    relatedDescription:
      "Gated-community flats in Medavakkam and Pallikaranai.",
  },
];

function relatedFor(
  slug: ChennaiCorridorSlug,
  neighborSlugs: ChennaiCorridorSlug[],
  extras: RelatedLinkItem[] = [],
): RelatedLinkItem[] {
  const neighbors = neighborSlugs.map((neighbor) => {
    const item = CHENNAI_CORRIDOR_NAV.find((entry) => entry.slug === neighbor);
    if (!item) {
      throw new Error(`Unknown corridor neighbour: ${neighbor}`);
    }
    return {
      title: item.relatedTitle,
      description: item.relatedDescription,
      href: item.path,
    };
  });

  const countries = NRI_COUNTRY_NAV.map((item) => ({
    title: item.relatedTitle,
    description: item.relatedDescription,
    href: item.path,
  }));

  return [
    ...neighbors,
    {
      title: "Property management services in Chennai",
      description: "The city-wide service page for apartments, villas and bungalows.",
      href: HUB_PATH,
    },
    {
      title: "NRI property management in Chennai",
      description: "The main page for owners who live abroad.",
      href: NRI_PATH,
    },
    {
      title: "Property management cost in Chennai",
      description: "Fee examples, the calculator and what is billed separately.",
      href: "/property-management-cost-chennai",
    },
    {
      title: "Services and inclusions",
      description: "What the annual management fee covers.",
      href: "/services",
    },
    {
      title: "Contact RelyBricks",
      description: "Share the property address and whether anyone is living there now.",
      href: "/contact",
    },
    ...countries,
    ...extras,
  ];
}

const OMR_PATH = corridorPath("omr");
const ADYAR_PATH = corridorPath("adyar");
const VELACHERY_PATH = corridorPath("velachery");
const ANNA_NAGAR_PATH = corridorPath("anna-nagar");
const ECR_PATH = corridorPath("ecr");
const PORUR_PATH = corridorPath("porur");
const TAMBARAM_PATH = corridorPath("tambaram");
const MEDAVAKKAM_PATH = corridorPath("medavakkam");

const omrPage: ChennaiCorridorPage = {
  slug: "omr",
  path: OMR_PATH,
  shortLabel: "OMR",
  hubTitle: "OMR",
  hubDescription:
    "Thoraipakkam, Perungudi and Sholinganallur apartments on the IT corridor.",
  metadata: {
    title: "Property Management in OMR, Chennai | RelyBricks",
    description:
      "Property management for apartments on OMR, from Perungudi to Sholinganallur and beyond: tenants, rent, maintenance and inspections for owners abroad.",
    path: OMR_PATH,
  },
  eyebrow: "OMR · Thoraipakkam, Perungudi, Sholinganallur",
  h1: "Property management on OMR, Chennai",
  opening:
    "OMR is Chennai’s main IT rental corridor. RelyBricks manages apartments from Perungudi and Thoraipakkam through Karapakkam and Sholinganallur, and further towards Navalur and Siruseri, for owners who live elsewhere in India or abroad. Tenant sourcing, rent follow-up, inspections and society coordination sit with one local team. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the fee calculator on this page, call +91 99520 04948, or email info@relybricks.com. Share the society name and whether the flat is tenanted or vacant.",
  localitiesTitle: "OMR pockets this page covers",
  localitiesIntro:
    "Sub-localities stay on this OMR page rather than separate URLs. The work is the same service, with local tenant and society realities.",
  localities: [
    {
      name: "Perungudi and Thoraipakkam",
      body: "Older and mid-rise IT apartments close to the city end of OMR. Tenants often work nearby, so notice periods and weekend inspections need a local contact.",
    },
    {
      name: "Karapakkam and Sholinganallur",
      body: "Denser gated stock with association rules, visitor logs and amenity charges. Society payments and access for vendors need someone on the ground.",
    },
    {
      name: "Navalur, Siruseri and further south",
      body: "Newer towers tied to SIPCOT and south-OMR campuses. Vacancy between project moves is common, so listing and screening cannot wait for a flight home.",
    },
  ],
  propertyTypesTitle: "Typical OMR property types",
  propertyTypes: [
    "2BHK and 3BHK IT apartments in gated communities",
    "Builder floors and mid-rise blocks near the OMR service road",
    "Investor flats held vacant between tenancies",
    "A smaller number of independent houses off the main corridor",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Many OMR flats are held by professionals who moved to the USA, UAE, Singapore or the UK after buying near their first Chennai workplace. Some owners still work in India but live in another city. The usual need is remote tenant control, not a weekend visit.",
  upkeepTitle: "OMR tenant and upkeep realities",
  upkeepIntro:
    "IT leases turn over faster than family homes. The local work is screening, society access, and a clean move-out before the next listing.",
  challenges: [
    {
      title: "IT tenant turnover",
      problem:
        "Campus moves, project endings and notice periods can empty an OMR flat with little warning. An owner abroad cannot interview every applicant.",
      solution:
        "RelyBricks sources and screens tenants, coordinates the agreement, and keeps vacant-property oversight running until the next tenancy starts.",
      inclusions: [
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Vacant-property oversight",
        "Move-out coordination",
      ],
    },
    {
      title: "Society rules and vendor access",
      problem:
        "Gated OMR communities often need prior approval for repairs, housekeeping and inspections. A missed association payment can block access.",
      solution:
        "Association payments, inspection visits and maintenance coordination stay with the Chennai team, with photos after each agreed visit.",
      inclusions: [
        "Association and community payment coordination",
        "Scheduled property inspections",
        "Maintenance coordination",
        "Photo and video reporting",
      ],
    },
    {
      title: "Rent follow-up across time zones",
      problem:
        "A delayed transfer is hard to chase from another country. Informal reminders from relatives rarely leave a record.",
      solution:
        "Rent collection and follow-up, tenant communication and owner reporting sit with one accountable team.",
      inclusions: [
        "Rent collection and follow-up",
        "Tenant communication",
        "Owner communication and reporting",
      ],
    },
  ],
  rent: { twoBhkMonthly: 26_000, threeBhkMonthly: 40_000 },
  faqs: [
    {
      question: "Can you manage my OMR apartment while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant apartments on OMR from the Chennai team. You approve decisions that need the owner. Inspections, tenant follow-up, bills and reporting continue while you are overseas.",
    },
    {
      question: "Can RelyBricks find tenants for my OMR flat?",
      answer:
        "Yes. Tenant sourcing is included in the annual management fee, along with screening, onboarding and rental agreement coordination. RelyBricks does not guarantee occupancy or a time-to-let.",
    },
    {
      question: "Which OMR localities does this page cover?",
      answer:
        "This page covers the OMR belt RelyBricks is asked about most often: Perungudi, Thoraipakkam, Karapakkam, Sholinganallur, Navalur and Siruseri. Share the society name if your building sits just off the main road.",
    },
    {
      question: "How is the RelyBricks fee calculated for an OMR apartment?",
      answer: `The public fee is ${FEE_LINE}. A 2BHK at the 2026 OMR median of ₹26,000 a month is an illustration only; your fee uses the actual rental value of your flat. Major works are coordinated at ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "What happens when an IT tenant gives notice on OMR?",
      answer:
        "RelyBricks coordinates the move-out, inspects the flat, and can start sourcing the next tenant. Vacant-property oversight continues until the home is occupied again, to the agreed scope.",
    },
  ],
  faqTitle: "Questions about property management on OMR",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management on OMR", OMR_PATH),
  service: {
    name: "Property management on OMR, Chennai",
    description:
      "On-ground property management for apartments on OMR, Chennai, including Perungudi, Thoraipakkam and Sholinganallur, covering tenants, rent, inspections and maintenance.",
    path: OMR_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for your OMR apartment?",
  ctaText:
    "Share the society name and whether the flat is tenanted or vacant. RelyBricks will propose a written plan within one business day.",
  neighborSlugs: ["ecr", "velachery", "medavakkam"],
};

const adyarPage: ChennaiCorridorPage = {
  slug: "adyar",
  path: ADYAR_PATH,
  shortLabel: "Adyar",
  hubTitle: "Adyar & Thiruvanmiyur",
  hubDescription:
    "Family and inherited flats in established south-Chennai neighbourhoods.",
  metadata: {
    title: "Property Management in Adyar, Chennai | RelyBricks",
    description:
      "Property management in Adyar and Thiruvanmiyur for family and inherited flats: tenant care, maintenance and inspections for owners abroad.",
    path: ADYAR_PATH,
  },
  eyebrow: "Adyar · Thiruvanmiyur",
  h1: "Property management in Adyar and Thiruvanmiyur, Chennai",
  opening:
    "Adyar and Thiruvanmiyur hold many family flats that stayed in Chennai after the next generation moved abroad. RelyBricks looks after tenanted and vacant homes in these established neighbourhoods: inspections, maintenance coordination, rent follow-up and reporting, without asking elderly parents to run vendors. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Call +91 99520 04948 or use the calculator on this page. Email: info@relybricks.com.",
  localitiesTitle: "Adyar and Thiruvanmiyur pockets",
  localitiesIntro:
    "Thiruvanmiyur is covered on this same page. Both areas mix older apartment blocks, independent houses and a smaller number of newer gated buildings.",
  localities: [
    {
      name: "Adyar",
      body: "Tree-lined streets, older apartment associations and independent houses. Many homes are long-held family property rather than recent investor stock.",
    },
    {
      name: "Thiruvanmiyur",
      body: "Coast-adjacent residential pockets towards ECR, with apartments and houses that still need the same tenant, bill and inspection follow-through.",
    },
    {
      name: "Nearby Kasturba Nagar and Indira Nagar edges",
      body: "Owners often describe the home as Adyar even when the building sits on a neighbouring street. Share the exact address at onboarding.",
    },
  ],
  propertyTypesTitle: "Typical Adyar property types",
  propertyTypes: [
    "Inherited 2BHK and 3BHK family flats",
    "Independent houses and builder floors",
    "Older association buildings with shared maintenance",
    "A smaller share of newer gated apartments",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Singapore and UK owners often retain an Adyar or Thiruvanmiyur flat after parents age or a sibling stays in Chennai. US owners also hold family homes here. The work is usually care of an inherited or long-held property, not a first-time investor lease.",
  upkeepTitle: "Family-flat care in Adyar",
  upkeepIntro:
    "Older buildings, long-term tenants and vacant parental homes need a steadier rhythm than IT-corridor churn.",
  challenges: [
    {
      title: "Inherited flats should not depend on relatives",
      problem:
        "A family home in Adyar often still has a parent or neighbour as the informal key-holder. That arrangement fails when a leak, tenant issue or bill appears.",
      solution:
        "RelyBricks becomes the local contact for tenants, vendors, inspections and owner reports. Family can stay informed without running the property.",
      inclusions: [
        "Tenant communication",
        "Maintenance coordination",
        "Owner communication and reporting",
      ],
    },
    {
      title: "Older buildings need documented visits",
      problem:
        "Seepage, plumbing and electrical issues in older Adyar blocks are hard to judge from a phone photo sent by a tenant.",
      solution:
        "Scheduled inspections with photo and video reporting give the owner a record before any repair is approved.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Maintenance coordination",
      ],
    },
    {
      title: "Vacant parental homes still age",
      problem:
        "A locked Adyar flat collects dust, unpaid association dues and unnoticed leaks. Flying in from Singapore or the UK for every small job is slow.",
      solution:
        "Vacant-property oversight, utility and tax coordination, and urgent issue follow-up keep the home watched between owner visits.",
      inclusions: [
        "Vacant-property oversight",
        "Utility bill coordination",
        "Property tax and payment coordination",
        "Urgent property issue coordination",
      ],
    },
  ],
  rent: { twoBhkMonthly: 25_000, threeBhkMonthly: 45_000 },
  faqs: [
    {
      question:
        "Can RelyBricks look after my family flat in Adyar while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant family flats in Adyar from the Chennai team, with inspections, maintenance coordination and owner reports. You do not need a relative to chase vendors.",
    },
    {
      question: "Do you cover Thiruvanmiyur as well as Adyar?",
      answer:
        "Yes. Thiruvanmiyur is covered on this same page. Share the building name and street so the team can plan access, association rules and inspection visits.",
    },
    {
      question: "Can you care for an inherited Adyar home that is currently vacant?",
      answer:
        "Yes. Vacant residential homes receive visits, cleaning and maintenance coordination to the agreed scope. Visit frequency follows the plan, not a single city-wide standard.",
    },
    {
      question: "How is the fee calculated for an Adyar or Thiruvanmiyur flat?",
      answer: `The public fee is ${FEE_LINE}. The 2026 median rents on this page are a local reference only. Your fee uses the actual rental value of your home. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Will my parents in Adyar still have to deal with tenants?",
      answer:
        "No. Day-to-day tenant calls and vendor follow-up sit with RelyBricks. Family can be copied if you want; they should not have to run the property.",
    },
  ],
  faqTitle: "Questions about property management in Adyar",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Adyar", ADYAR_PATH),
  service: {
    name: "Property management in Adyar and Thiruvanmiyur, Chennai",
    description:
      "Property management in Adyar and Thiruvanmiyur for family and inherited flats, including tenant care, maintenance, inspections and vacant-home oversight.",
    path: ADYAR_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need someone local for a family flat in Adyar?",
  ctaText:
    "Share whether the home is tenanted or vacant, and whether anyone in Chennai currently holds a key.",
  neighborSlugs: ["velachery", "ecr", "omr"],
};

const velacheryPage: ChennaiCorridorPage = {
  slug: "velachery",
  path: VELACHERY_PATH,
  shortLabel: "Velachery",
  hubTitle: "Velachery & Madipakkam",
  hubDescription:
    "High-demand rental pockets where monsoon drainage checks matter.",
  metadata: {
    title: "Property Management in Velachery, Chennai | RelyBricks",
    description:
      "Property management in Velachery and Madipakkam: tenants, rent, monsoon checks, maintenance and inspections for owners living abroad.",
    path: VELACHERY_PATH,
  },
  eyebrow: "Velachery · Madipakkam",
  h1: "Property management in Velachery and Madipakkam, Chennai",
  opening:
    "Velachery and Madipakkam are busy rental pockets south of the city, with strong tenant demand and a well-known monsoon drainage risk. RelyBricks manages tenanted and vacant flats here for owners who cannot check a sump, terrace drain or basement after heavy rain. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the calculator on this page or call +91 99520 04948. Email: info@relybricks.com.",
  localitiesTitle: "Velachery and Madipakkam pockets",
  localitiesIntro:
    "Madipakkam is covered on this same page. Both areas mix apartment associations, independent houses and streets that flood more quickly than higher ground.",
  localities: [
    {
      name: "Velachery",
      body: "A dense residential and rental market around the lake and MRTS belt. Tenant demand is steady; drainage and seepage checks matter before and during the north-east monsoon.",
    },
    {
      name: "Madipakkam",
      body: "Independent houses, builder floors and apartments towards Medavakkam. Owners often need the same tenant and bill follow-up, plus a local eye on waterlogging.",
    },
    {
      name: "Nearby streets towards Adambakkam",
      body: "Some owners describe a Velachery home that sits on a neighbouring road. Share the exact address so inspection access can be planned.",
    },
  ],
  propertyTypesTitle: "Typical Velachery property types",
  propertyTypes: [
    "2BHK and 3BHK rental apartments",
    "Builder floors and independent houses",
    "Gated blocks with association maintenance",
    "Vacant flats between tenancies",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Velachery and Madipakkam flats are often held by owners in the UAE, Singapore, the USA or another Indian city who bought for rental demand. Some are family homes kept after a move. The practical need is tenant continuity plus monsoon readiness.",
  upkeepTitle: "Monsoon and tenant realities",
  upkeepIntro:
    "Heavy rain exposes blocked drains, terrace outlets and low parking. A tenant message is not a substitute for a documented visit.",
  challenges: [
    {
      title: "Monsoon drainage and seepage",
      problem:
        "Velachery and Madipakkam streets can waterlog quickly. Blocked terrace drains, damp walls and basement seepage are easy to miss from abroad.",
      solution:
        "RelyBricks can inspect before and during the monsoon, photograph issues, and coordinate agreed repairs. Urgent issues are followed up locally.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Maintenance coordination",
        "Urgent property issue coordination",
      ],
    },
    {
      title: "High rental demand still needs screening",
      problem:
        "A busy Velachery listing can attract applicants quickly. Speed without screening or a written agreement creates later disputes.",
      solution:
        "Tenant sourcing, screening, onboarding and rental agreement coordination stay with one team.",
      inclusions: [
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Rental agreement coordination",
      ],
    },
    {
      title: "Bills and association dues during vacancy",
      problem:
        "An empty Madipakkam flat still needs electricity, water and association payments. Missed dues become a local problem the owner only hears about later.",
      solution:
        "Utility, tax and association payment coordination, plus vacant-property oversight, keep the home in order between tenants.",
      inclusions: [
        "Utility bill coordination",
        "Association and community payment coordination",
        "Vacant-property oversight",
      ],
    },
  ],
  rent: { twoBhkMonthly: 24_000, threeBhkMonthly: 38_000 },
  faqs: [
    {
      question: "Can RelyBricks manage my Velachery flat while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant flats in Velachery from the Chennai team, including inspections, tenant follow-up, bills and reporting.",
    },
    {
      question: "How do you prepare a Velachery home for the monsoon?",
      answer:
        "The team can inspect terrace drains, visible seepage, electrical points at risk of damp, and other agreed items, then share photos and coordinate repairs you approve. Preparation follows the management scope for that property.",
    },
    {
      question: "Do you cover Madipakkam as well as Velachery?",
      answer:
        "Yes. Madipakkam is covered on this same page. Share the street and building so access and monsoon checks can be planned.",
    },
    {
      question: "How is the fee calculated for a Velachery or Madipakkam flat?",
      answer: `The public fee is ${FEE_LINE}. Median rents on this page are a 2026 local reference, not a quote for your flat. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Can you manage a vacant Madipakkam house through the rainy season?",
      answer:
        "Yes. Vacant residential homes receive oversight to the agreed scope, including visits and coordination of cleaning or repairs you approve.",
    },
  ],
  faqTitle: "Questions about property management in Velachery",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Velachery", VELACHERY_PATH),
  service: {
    name: "Property management in Velachery and Madipakkam, Chennai",
    description:
      "Property management in Velachery and Madipakkam covering tenants, rent, monsoon checks, maintenance and inspections for owners living away.",
    path: VELACHERY_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for a Velachery or Madipakkam home?",
  ctaText:
    "Share whether the property is tenanted or vacant, and any monsoon issues you already know about.",
  neighborSlugs: ["adyar", "medavakkam", "tambaram"],
};

const annaNagarPage: ChennaiCorridorPage = {
  slug: "anna-nagar",
  path: ANNA_NAGAR_PATH,
  shortLabel: "Anna Nagar",
  hubTitle: "Anna Nagar & Mogappair",
  hubDescription:
    "Planned residential pockets with long-held family and rental homes.",
  metadata: {
    title: "Property Management in Anna Nagar, Chennai | RelyBricks",
    description:
      "Property management in Anna Nagar and Mogappair: tenant management, rent collection, maintenance and inspections for owners living away.",
    path: ANNA_NAGAR_PATH,
  },
  eyebrow: "Anna Nagar · Mogappair",
  h1: "Property management in Anna Nagar and Mogappair, Chennai",
  opening:
    "Anna Nagar and Mogappair are planned residential neighbourhoods with long-term landlords, family homes and a mix of apartments and independent houses. RelyBricks manages tenanted and vacant property here for owners who live elsewhere in India or abroad. Tenant management, rent collection, maintenance and inspections stay with one local team. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Call +91 99520 04948, email info@relybricks.com, or estimate the fee on this page.",
  localitiesTitle: "Anna Nagar and Mogappair pockets",
  localitiesIntro:
    "Mogappair is covered on this same page. Both areas have numbered avenues, association buildings and independent houses that still need bills and maintenance followed through.",
  localities: [
    {
      name: "Anna Nagar",
      body: "Established avenues with apartments, builder floors and independent houses. Many owners have held the property for years and need steady tenant and upkeep control.",
    },
    {
      name: "Anna Nagar West and East extensions",
      body: "Slightly newer stock towards the inner ring road, often tenanted by professionals. Society rules and parking access still need a local contact.",
    },
    {
      name: "Mogappair",
      body: "Residential pockets west of Anna Nagar with apartments and houses. Owners often want the same service without treating Mogappair as a separate city.",
    },
  ],
  propertyTypesTitle: "Typical Anna Nagar property types",
  propertyTypes: [
    "Family-held 2BHK and 3BHK apartments",
    "Independent houses and builder floors",
    "Association buildings with shared maintenance",
    "Homes kept vacant while the family lives away",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Anna Nagar and Mogappair landlords are often long-term owners in Singapore, the UK, the USA or another Indian city. Some flats are inherited; others were bought while the family still lived in west Chennai. The usual request is reliable tenant management rather than a first listing.",
  upkeepTitle: "Long-held homes and tenant continuity",
  upkeepIntro:
    "These neighbourhoods reward steady inspections, bill payment and renewal follow-up more than rapid IT-corridor churn.",
  challenges: [
    {
      title: "Long-term tenants still need a named manager",
      problem:
        "A tenant of several years can drift on rent dates, minor repairs or renewal paperwork if nobody local owns the follow-up.",
      solution:
        "Rent collection, tenant communication, renewal coordination and inspections stay with RelyBricks.",
      inclusions: [
        "Rent collection and follow-up",
        "Tenant communication",
        "Renewal coordination",
        "Scheduled property inspections",
      ],
    },
    {
      title: "Family homes with aging fittings",
      problem:
        "Anna Nagar houses and older flats often need plumbing, electrical or waterproofing work that an owner abroad cannot supervise.",
      solution:
        "Maintenance coordination and photo reports come first. Major works are project-managed separately at the published project fee.",
      inclusions: [
        "Maintenance coordination",
        "Photo and video reporting",
        "Urgent property issue coordination",
      ],
    },
    {
      title: "Mogappair homes left vacant",
      problem:
        "A locked Mogappair flat still needs association dues, utility readings and a check after storms.",
      solution:
        "Vacant-property oversight, payment coordination and owner reporting keep the home watched.",
      inclusions: [
        "Vacant-property oversight",
        "Association and community payment coordination",
        "Utility bill coordination",
        "Owner communication and reporting",
      ],
    },
  ],
  rent: { twoBhkMonthly: 27_000, threeBhkMonthly: 45_000 },
  faqs: [
    {
      question: "Can you manage my Anna Nagar flat while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant homes in Anna Nagar from the Chennai team, including tenants, rent, maintenance and inspections.",
    },
    {
      question: "Do you cover Mogappair as well as Anna Nagar?",
      answer:
        "Yes. Mogappair is covered on this same page. Share the avenue or building name so visits and association access can be planned.",
    },
    {
      question: "Can RelyBricks handle renewals for a long-term Anna Nagar tenant?",
      answer:
        "Yes. Renewal coordination is included in the annual management fee, along with tenant communication and rent follow-up. You approve commercial terms that need the owner.",
    },
    {
      question: "How is the fee calculated for an Anna Nagar or Mogappair home?",
      answer: `The public fee is ${FEE_LINE}. Median rents on this page are a 2026 local reference. Your fee uses the actual rental value. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Do you manage independent houses in Anna Nagar?",
      answer:
        "Yes. RelyBricks manages apartments, villas and bungalows in Chennai. Plots and land are scoped separately.",
    },
  ],
  faqTitle: "Questions about property management in Anna Nagar",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Anna Nagar", ANNA_NAGAR_PATH),
  service: {
    name: "Property management in Anna Nagar and Mogappair, Chennai",
    description:
      "Property management in Anna Nagar and Mogappair covering tenant management, rent collection, maintenance and inspections for owners living away.",
    path: ANNA_NAGAR_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for an Anna Nagar or Mogappair home?",
  ctaText:
    "Share the property type and whether it is tenanted or vacant. RelyBricks will propose a written plan.",
  neighborSlugs: ["porur"],
};

const ecrPage: ChennaiCorridorPage = {
  slug: "ecr",
  path: ECR_PATH,
  shortLabel: "ECR",
  hubTitle: "ECR",
  hubDescription:
    "Neelankarai, Palavakkam and Injambakkam villas and gated homes.",
  metadata: {
    title: "Property Management in ECR, Chennai | RelyBricks",
    description:
      "Care for villas and gated-community homes on ECR, Chennai: inspections, maintenance, tenants and reporting for owners living away.",
    path: ECR_PATH,
  },
  eyebrow: "ECR · Neelankarai, Palavakkam, Injambakkam",
  h1: "Property management on ECR, Chennai",
  opening:
    "ECR homes are often villas, independent houses and gated-community residences rather than compact IT apartments. RelyBricks manages owner-side care on this coastal stretch — Neelankarai, Palavakkam, Injambakkam and nearby pockets — for people who live away. Inspections, maintenance, tenants and reporting stay local. This page is about looking after a home you own. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Call +91 99520 04948 or use the calculator on this page. Email: info@relybricks.com.",
  localitiesTitle: "ECR pockets this page covers",
  localitiesIntro:
    "Search results for ECR often mix holiday lets with owner-side management. RelyBricks looks after the property for the owner: vacancy, tenants, upkeep and reporting.",
  localities: [
    {
      name: "Neelankarai",
      body: "Coast-adjacent villas and apartments towards Thiruvanmiyur. Salt air, compound walls and vacant periods need regular local visits.",
    },
    {
      name: "Palavakkam",
      body: "A mix of independent houses and gated homes. Vendor access, garden or terrace upkeep and tenant communication need someone who can attend.",
    },
    {
      name: "Injambakkam and nearby ECR stretches",
      body: "Larger plots and villas further south. Vacant homes here are harder to watch from another city without a named local team.",
    },
  ],
  propertyTypesTitle: "Typical ECR property types",
  propertyTypes: [
    "Independent villas and bungalows",
    "Gated-community houses and apartments",
    "Coastal homes left vacant between owner visits",
    "A smaller number of standard rental flats",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "ECR owners are often US, UK, UAE or Singapore-based families who keep a villa or gated home for later use, occasional stays, or a long-term tenant. The work is property care and vacancy control.",
  upkeepTitle: "Coastal upkeep and vacancy",
  upkeepIntro:
    "Salt air, humidity, compound drainage and unused plumbing show up faster on ECR than in inland apartment blocks.",
  challenges: [
    {
      title: "Salt air and coastal wear",
      problem:
        "Metal fittings, external paint, pumps and terrace waterproofing on ECR homes weather faster. An owner abroad cannot see early corrosion or damp.",
      solution:
        "Scheduled inspections with photo and video reporting, then maintenance coordination for work you approve.",
      inclusions: [
        "Scheduled property inspections",
        "Photo and video reporting",
        "Maintenance coordination",
      ],
    },
    {
      title: "Vacant villas still need watching",
      problem:
        "A locked ECR villa can hide leaks, pest issues, unpaid bills and compound problems for months.",
      solution:
        "Vacant-property oversight, utility and tax coordination, and urgent issue follow-up keep the home on a visit rhythm.",
      inclusions: [
        "Vacant-property oversight",
        "Utility bill coordination",
        "Property tax and payment coordination",
        "Urgent property issue coordination",
      ],
    },
    {
      title: "Tenants or caretakers without a record",
      problem:
        "A local caretaker or tenant update by phone is hard to verify. Villa repairs also involve more vendors than a compact flat.",
      solution:
        "Tenant communication, vendor coordination and owner reporting sit with RelyBricks, with photos after agreed visits.",
      inclusions: [
        "Tenant communication",
        "Maintenance coordination",
        "Owner communication and reporting",
      ],
    },
  ],
  rent: { twoBhkMonthly: 30_000, threeBhkMonthly: 55_000 },
  faqs: [
    {
      question: "Can RelyBricks maintain a villa on ECR while I live abroad?",
      answer:
        "Yes. RelyBricks manages villas, bungalows and gated homes on ECR, including inspections, maintenance coordination, bills and owner reporting while you live away.",
    },
    {
      question: "Do you manage vacant homes on ECR?",
      answer:
        "Yes. Vacant residential homes on ECR receive oversight to the agreed scope: visits, cleaning and maintenance coordination. Visit frequency follows the plan.",
    },
    {
      question: "Which ECR localities does this page cover?",
      answer:
        "This page covers Neelankarai, Palavakkam, Injambakkam and nearby ECR stretches. Share the exact address if the home sits towards Akkarai or further south.",
    },
    {
      question: "How is the fee calculated for an ECR villa or apartment?",
      answer: `The public fee is ${FEE_LINE}. The 2026 median rents on this page are a local reference for apartments; villa rents vary widely. Your fee uses the actual rental value of the home. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Is this page about holiday villa rentals?",
      answer:
        "No. This page is for owners who need the home looked after: tenants or vacancy, inspections, maintenance and reporting. RelyBricks does not operate holiday lets.",
    },
  ],
  faqTitle: "Questions about property management on ECR",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management on ECR", ECR_PATH),
  service: {
    name: "Property management on ECR, Chennai",
    description:
      "Owner-side property management for villas and gated homes on ECR, Chennai, including inspections, maintenance, tenants, vacancy and reporting.",
    path: ECR_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for an ECR villa or gated home?",
  ctaText:
    "Share whether the home is tenanted or vacant, and any coastal upkeep issues you already know about.",
  neighborSlugs: ["omr", "adyar"],
};

const porurPage: ChennaiCorridorPage = {
  slug: "porur",
  path: PORUR_PATH,
  shortLabel: "Porur",
  hubTitle: "Porur & Valasaravakkam",
  hubDescription:
    "West-Chennai apartments serving the DLF and IT-park catchment.",
  metadata: {
    title: "Property Management in Porur, Chennai | RelyBricks",
    description:
      "Property management in Porur and Valasaravakkam: tenant sourcing, rent collection, maintenance and inspections for owners living away.",
    path: PORUR_PATH,
  },
  eyebrow: "Porur · Valasaravakkam",
  h1: "Property management in Porur and Valasaravakkam, Chennai",
  opening:
    "Porur and Valasaravakkam sit in west Chennai’s DLF and IT-park catchment. RelyBricks manages apartments and independent houses here for owners who live away: tenant sourcing, rent collection, maintenance and inspections. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the calculator on this page, call +91 99520 04948, or email info@relybricks.com.",
  localitiesTitle: "Porur and Valasaravakkam pockets",
  localitiesIntro:
    "Valasaravakkam is covered on this same page. Both areas mix gated apartments, older independent houses and rental demand from nearby offices.",
  localities: [
    {
      name: "Porur",
      body: "Apartments and houses near the lake and the Mount-Poonamallee Road belt. IT and office tenants often want a straightforward lease and a local contact for repairs.",
    },
    {
      name: "Valasaravakkam",
      body: "Residential streets towards Arcot Road, with apartments and independent houses. Owners often need the same tenant and bill follow-up as Porur.",
    },
    {
      name: "Nearby Iyyappanthangal and Moulivakkam edges",
      body: "Some owners describe a Porur home that sits just west or south of the junction. Share the exact address at onboarding.",
    },
  ],
  propertyTypesTitle: "Typical Porur property types",
  propertyTypes: [
    "2BHK and 3BHK apartments aimed at working tenants",
    "Gated communities near the IT-park catchment",
    "Independent houses and builder floors",
    "Investor flats held for rent",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Porur and Valasaravakkam flats are often held by owners in the UAE, USA, Singapore or another Indian city who bought for west-Chennai rental demand. The usual need is tenant sourcing and day-to-day follow-up.",
  upkeepTitle: "West-Chennai tenant realities",
  upkeepIntro:
    "Office-linked leases still turn over. Vacancy, screening and repair access matter as much as the listing itself.",
  challenges: [
    {
      title: "Finding the next tenant",
      problem:
        "A Porur flat can sit empty if listing, visits and screening wait for the owner’s next trip to Chennai.",
      solution:
        "Tenant sourcing, screening, onboarding and agreement coordination are included in the management fee.",
      inclusions: [
        "Tenant sourcing",
        "Tenant screening and onboarding",
        "Rental agreement coordination",
      ],
    },
    {
      title: "IT and office tenant turnover",
      problem:
        "Project moves create notice periods and vacant weeks. Rent follow-up and move-out checks need a local owner of the process.",
      solution:
        "Rent collection, move-out coordination, inspections and vacant-property oversight stay with RelyBricks.",
      inclusions: [
        "Rent collection and follow-up",
        "Move-out coordination",
        "Scheduled property inspections",
        "Vacant-property oversight",
      ],
    },
    {
      title: "Repairs in mixed apartment and house stock",
      problem:
        "Valasaravakkam houses and Porur apartments generate different vendor needs. An owner abroad cannot brief every plumber.",
      solution:
        "Maintenance coordination, photo reports and urgent issue follow-up keep repairs documented.",
      inclusions: [
        "Maintenance coordination",
        "Photo and video reporting",
        "Urgent property issue coordination",
      ],
    },
  ],
  rent: { twoBhkMonthly: 20_000, threeBhkMonthly: 34_000 },
  faqs: [
    {
      question: "Can RelyBricks find tenants for my flat in Porur?",
      answer:
        "Yes. Tenant sourcing is included in the annual management fee, with screening, onboarding and rental agreement coordination. RelyBricks does not guarantee occupancy.",
    },
    {
      question: "Do you cover Valasaravakkam as well as Porur?",
      answer:
        "Yes. Valasaravakkam is covered on this same page. Share the street and building so visits can be planned.",
    },
    {
      question: "Can you manage my Porur flat while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant homes in Porur from the Chennai team, including rent follow-up, maintenance and inspections.",
    },
    {
      question: "How is the fee calculated for a Porur or Valasaravakkam flat?",
      answer: `The public fee is ${FEE_LINE}. A 2BHK at the 2026 Porur median of ₹20,000 a month still produces a percentage fee above the ₹21,000 minimum. Your fee uses the actual rental value. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Do you manage independent houses in Valasaravakkam?",
      answer:
        "Yes. RelyBricks manages apartments, villas and bungalows in Chennai. Plots and land are quoted separately.",
    },
  ],
  faqTitle: "Questions about property management in Porur",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Porur", PORUR_PATH),
  service: {
    name: "Property management in Porur and Valasaravakkam, Chennai",
    description:
      "Property management in Porur and Valasaravakkam covering tenant sourcing, rent collection, maintenance and inspections for owners living away.",
    path: PORUR_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for a Porur or Valasaravakkam home?",
  ctaText:
    "Share whether you need a tenant, ongoing management, or vacant-home care.",
  neighborSlugs: ["anna-nagar"],
};

const tambaramPage: ChennaiCorridorPage = {
  slug: "tambaram",
  path: TAMBARAM_PATH,
  shortLabel: "Tambaram",
  hubTitle: "Pallavaram & Tambaram",
  hubDescription:
    "GST Road investor flats from Pallavaram through Chromepet to Tambaram.",
  metadata: {
    title: "Property Management in Tambaram, Chennai | RelyBricks",
    description:
      "Property management in Pallavaram and Tambaram on GST Road: tenants, rent, maintenance and inspections for owners living abroad.",
    path: TAMBARAM_PATH,
  },
  eyebrow: "Pallavaram · Tambaram · GST Road",
  h1: "Property management in Pallavaram and Tambaram, Chennai",
  opening:
    "Pallavaram, Chromepet and Tambaram form a GST Road belt of investor flats, airport-side apartments and family homes. RelyBricks manages tenanted and vacant property here for owners who live abroad or in another city. Tenants, rent, maintenance and inspections stay with one local team. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Call +91 99520 04948, WhatsApp the same number, or use the calculator on this page. Email: info@relybricks.com.",
  localitiesTitle: "GST Road pockets this page covers",
  localitiesIntro:
    "Chromepet sits between Pallavaram and Tambaram and is covered on this same page. The service is owner-side management, not a separate Chromepet URL.",
  localities: [
    {
      name: "Pallavaram",
      body: "Apartments and houses near GST Road and the airport side of south Chennai. Investor flats here often need tenant sourcing and vacancy control.",
    },
    {
      name: "Chromepet",
      body: "A dense rental stretch between Pallavaram and Tambaram. Owners frequently group it with the same GST Road management need.",
    },
    {
      name: "Tambaram",
      body: "A larger residential and rental market around the railway and bus hubs. Tenanted flats and vacant investor units both need a local contact.",
    },
  ],
  propertyTypesTitle: "Typical Pallavaram and Tambaram property types",
  propertyTypes: [
    "Investor 2BHK and 3BHK apartments",
    "Gated communities off GST Road",
    "Independent houses in older residential streets",
    "Flats held vacant between tenancies",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "UAE and GCC investors, Singapore owners and families who moved within India often hold GST Road flats. Some owners hold more than one unit. The usual need is tenant continuity, vacancy control and a clean reporting trail.",
  upkeepTitle: "Investor-flat realities on GST Road",
  upkeepIntro:
    "These homes are often bought for rent. Empty months, tenant churn and delayed repairs cost more than a missed weekend visit.",
  challenges: [
    {
      title: "Investor flats between tenancies",
      problem:
        "A vacant Pallavaram or Tambaram flat still needs listing, visits and bill payment. Waiting for the owner to fly in extends the empty period.",
      solution:
        "Tenant sourcing, vacant-property oversight and move-out coordination keep the next tenancy moving.",
      inclusions: [
        "Tenant sourcing",
        "Vacant-property oversight",
        "Move-out coordination",
        "Tenant screening and onboarding",
      ],
    },
    {
      title: "More than one GST Road unit",
      problem:
        "An owner with flats in Chromepet and Tambaram can end up with different brokers and no single record.",
      solution:
        "Each home can sit with the same RelyBricks inclusions: tenants, inspections, bills and reporting. Portfolio pricing may be agreed separately.",
      inclusions: [
        "Owner communication and reporting",
        "Scheduled property inspections",
        "Rent collection and follow-up",
      ],
    },
    {
      title: "Repairs and society access from abroad",
      problem:
        "GST Road apartments still have association rules, parking constraints and vendor timing that an owner in Dubai or Singapore cannot manage live.",
      solution:
        "Maintenance coordination, association payments and photo reports stay with the Chennai team.",
      inclusions: [
        "Maintenance coordination",
        "Association and community payment coordination",
        "Photo and video reporting",
      ],
    },
  ],
  rent: { twoBhkMonthly: 26_000, threeBhkMonthly: 38_000 },
  faqs: [
    {
      question:
        "Can RelyBricks manage my flat in Tambaram while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant flats in Tambaram from the Chennai team, including tenants, rent, maintenance and inspections.",
    },
    {
      question: "Do you cover Pallavaram and Chromepet?",
      answer:
        "Yes. Pallavaram and Chromepet are covered on this same GST Road page, along with Tambaram. Share the society or street name at onboarding.",
    },
    {
      question: "Can RelyBricks manage more than one flat on GST Road?",
      answer:
        "Yes. Each property is managed to the agreed scope. The public fee is calculated per property; portfolio pricing may be agreed separately.",
    },
    {
      question: "How is the fee calculated for a Pallavaram or Tambaram flat?",
      answer: `The public fee is ${FEE_LINE}. Median rents on this page are a 2026 local reference. Your fee uses the actual rental value. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Can you find a tenant for a vacant Chromepet apartment?",
      answer:
        "Yes. Tenant sourcing is included in the annual management fee. RelyBricks does not guarantee occupancy or a time-to-let.",
    },
  ],
  faqTitle: "Questions about property management in Tambaram",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Tambaram", TAMBARAM_PATH),
  service: {
    name: "Property management in Pallavaram and Tambaram, Chennai",
    description:
      "Property management in Pallavaram, Chromepet and Tambaram on GST Road, covering tenants, rent, maintenance and inspections for owners living abroad.",
    path: TAMBARAM_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for a GST Road flat?",
  ctaText:
    "Share how many units you hold and whether each one is tenanted or vacant.",
  neighborSlugs: ["velachery", "medavakkam"],
};

const medavakkamPage: ChennaiCorridorPage = {
  slug: "medavakkam",
  path: MEDAVAKKAM_PATH,
  shortLabel: "Medavakkam",
  hubTitle: "Medavakkam & Pallikaranai",
  hubDescription:
    "Mid-segment gated communities south of Velachery and west of OMR.",
  metadata: {
    title: "Property Management in Medavakkam, Chennai | RelyBricks",
    description:
      "Property management in Medavakkam and Pallikaranai: tenant care, rent collection, maintenance and inspections for owners living away.",
    path: MEDAVAKKAM_PATH,
  },
  eyebrow: "Medavakkam · Pallikaranai",
  h1: "Property management in Medavakkam and Pallikaranai, Chennai",
  opening:
    "Medavakkam and Pallikaranai are mid-segment residential catchments between Velachery and the south-OMR belt. RelyBricks manages gated-community flats and independent houses here for owners who live away: tenant care, rent collection, maintenance and inspections. End-to-end management is priced at 12% of annual rental value, subject to a minimum annual fee of ₹21,000 + applicable GST.",
  supporting:
    "Use the calculator on this page or call +91 99520 04948. Email: info@relybricks.com.",
  localitiesTitle: "Medavakkam and Pallikaranai pockets",
  localitiesIntro:
    "Pallikaranai is covered on this same page. Both areas have newer gated stock, association rules and monsoon drainage that owners abroad cannot check themselves.",
  localities: [
    {
      name: "Medavakkam",
      body: "Gated apartments and independent houses along the Medavakkam main road. Tenant demand comes from south-Chennai workplaces and families who want a newer building.",
    },
    {
      name: "Pallikaranai",
      body: "Residential pockets towards the marsh and OMR links. Drainage, seepage and vacant-home checks matter in the monsoon as much as tenant follow-up.",
    },
    {
      name: "Nearby streets towards Kovilambakkam",
      body: "Some owners describe a Medavakkam home that sits on a neighbouring road. Share the exact address so visits can be planned.",
    },
  ],
  propertyTypesTitle: "Typical Medavakkam property types",
  propertyTypes: [
    "Mid-segment 2BHK and 3BHK gated apartments",
    "Association buildings with shared amenities",
    "Independent houses in older streets",
    "Investor flats held for rent or vacancy",
  ],
  ownerProfileTitle: "Who usually owns these homes",
  ownerProfile:
    "Medavakkam and Pallikaranai flats are often held by UAE, Singapore, USA or out-of-station Indian owners who bought a newer gated unit. The usual need is tenant care, society coordination and monsoon checks.",
  upkeepTitle: "Gated-community and monsoon realities",
  upkeepIntro:
    "Newer buildings still leak, and association access still needs a local contact. Vacant units between tenants need the same attention.",
  challenges: [
    {
      title: "Gated-community rules",
      problem:
        "Medavakkam associations often control visitor access, repair slots and amenity payments. A missed due can delay an inspection or vendor.",
      solution:
        "Association payment coordination, inspections and maintenance follow-up stay with RelyBricks.",
      inclusions: [
        "Association and community payment coordination",
        "Scheduled property inspections",
        "Maintenance coordination",
      ],
    },
    {
      title: "Pallikaranai drainage and vacancy",
      problem:
        "Low-lying stretches can hold water after heavy rain. A vacant flat may hide seepage until the next tenant visit.",
      solution:
        "Vacant-property oversight, photo inspections and urgent issue coordination keep the home watched.",
      inclusions: [
        "Vacant-property oversight",
        "Photo and video reporting",
        "Urgent property issue coordination",
      ],
    },
    {
      title: "Tenant care without a local relative",
      problem:
        "Owners abroad often have no nearby family in Medavakkam. Rent dates, repair calls and renewals then stall.",
      solution:
        "Tenant communication, rent follow-up, renewal coordination and owner reporting sit with one team.",
      inclusions: [
        "Tenant communication",
        "Rent collection and follow-up",
        "Renewal coordination",
        "Owner communication and reporting",
      ],
    },
  ],
  rent: { twoBhkMonthly: 26_000, threeBhkMonthly: 36_000 },
  faqs: [
    {
      question:
        "Can RelyBricks manage my flat in Medavakkam while I live abroad?",
      answer:
        "Yes. RelyBricks manages tenanted and vacant flats in Medavakkam from the Chennai team, including tenant care, rent, maintenance and inspections.",
    },
    {
      question: "Do you cover Pallikaranai as well as Medavakkam?",
      answer:
        "Yes. Pallikaranai is covered on this same page. Share the society or street name so access and monsoon checks can be planned.",
    },
    {
      question: "Can you look after a vacant gated flat in Pallikaranai?",
      answer:
        "Yes. Vacant residential homes receive oversight to the agreed scope, including visits and coordination of cleaning or repairs you approve.",
    },
    {
      question: "How is the fee calculated for a Medavakkam or Pallikaranai flat?",
      answer: `The public fee is ${FEE_LINE}. Median rents on this page are a 2026 local reference. Your fee uses the actual rental value. Major works are ${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + ${GST_LABEL}.`,
    },
    {
      question: "Do association payments sit inside the management fee?",
      answer:
        "RelyBricks coordinates association and community payments. The amounts paid to the association, utilities or the government stay separate from the management fee.",
    },
  ],
  faqTitle: "Questions about property management in Medavakkam",
  related: [],
  breadcrumbs: breadcrumbsFor("Property Management in Medavakkam", MEDAVAKKAM_PATH),
  service: {
    name: "Property management in Medavakkam and Pallikaranai, Chennai",
    description:
      "Property management in Medavakkam and Pallikaranai covering tenant care, rent collection, maintenance and inspections for owners living away.",
    path: MEDAVAKKAM_PATH,
    serviceType: "Property management",
  },
  ctaHeading: "Need a local team for a Medavakkam or Pallikaranai home?",
  ctaText:
    "Share the society name and whether the flat is tenanted or vacant.",
  neighborSlugs: ["omr", "velachery", "tambaram"],
};

omrPage.related = relatedFor("omr", omrPage.neighborSlugs, [
  {
    title: "Tenant management in Chennai",
    description: "Sourcing, screening, rent collection and renewals.",
    href: "/tenant-management-chennai",
  },
]);
adyarPage.related = relatedFor("adyar", adyarPage.neighborSlugs, [
  {
    title: "Manage property from abroad",
    description: "A practical owner guide for documents, tenants and bills.",
    href: "/manage-property-in-chennai-from-abroad",
  },
]);
velacheryPage.related = relatedFor("velachery", velacheryPage.neighborSlugs, [
  {
    title: "Manage property from abroad",
    description: "A practical owner guide for documents, tenants and bills.",
    href: "/manage-property-in-chennai-from-abroad",
  },
]);
annaNagarPage.related = relatedFor("anna-nagar", annaNagarPage.neighborSlugs, [
  {
    title: "Tenant management in Chennai",
    description: "Sourcing, screening, rent collection and renewals.",
    href: "/tenant-management-chennai",
  },
]);
ecrPage.related = relatedFor("ecr", ecrPage.neighborSlugs, [
  {
    title: "Manage property from abroad",
    description: "A practical owner guide for documents, tenants and bills.",
    href: "/manage-property-in-chennai-from-abroad",
  },
]);
porurPage.related = relatedFor("porur", porurPage.neighborSlugs, [
  {
    title: "Tenant management in Chennai",
    description: "Sourcing, screening, rent collection and renewals.",
    href: "/tenant-management-chennai",
  },
]);
tambaramPage.related = relatedFor("tambaram", tambaramPage.neighborSlugs);
medavakkamPage.related = relatedFor("medavakkam", medavakkamPage.neighborSlugs);

export const CHENNAI_CORRIDOR_PAGES: Record<
  ChennaiCorridorSlug,
  ChennaiCorridorPage
> = {
  omr: omrPage,
  adyar: adyarPage,
  velachery: velacheryPage,
  "anna-nagar": annaNagarPage,
  ecr: ecrPage,
  porur: porurPage,
  tambaram: tambaramPage,
  medavakkam: medavakkamPage,
};

export function getChennaiCorridorPage(
  slug: string,
): ChennaiCorridorPage | undefined {
  if ((CHENNAI_CORRIDOR_SLUGS as readonly string[]).includes(slug)) {
    return CHENNAI_CORRIDOR_PAGES[slug as ChennaiCorridorSlug];
  }
  return undefined;
}

export const CHENNAI_CORRIDOR_PATHS = CHENNAI_CORRIDOR_NAV.map(
  (item) => item.path,
);
