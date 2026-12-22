import type { FaqItem } from "@/lib/home-faq";
import type { BreadcrumbItem } from "@/lib/jsonld";
import type { RelatedLinkItem } from "@/components/content/types";
import { RENT_BENCHMARK_SOURCE } from "@/data/chennai-rent-benchmarks";
import {
  HOME_CRUMB,
  NRI_PATH,
  COST_PATH,
} from "./aeo-shared";
import {
  DEFAULT_YIELD_INPUT,
  calculateRentalYield,
} from "@/lib/rental-yield";
import { formatInr } from "@/lib/pricing";

export const YIELD_PATH = "/chennai-nri-rental-yield-calculator";

export const YIELD_METADATA = {
  title: "Chennai Rental Yield Calculator for NRIs | RelyBricks",
  description:
    "Estimate your Chennai rental yield and net income after TDS, maintenance and management fees, in INR and your home currency. Free tool.",
  path: YIELD_PATH,
};

export const YIELD_H1 =
  "Chennai rental yield and net income calculator for NRIs";

export const YIELD_OPENING =
  "Use this free calculator to estimate gross rental yield, net rental income and illustrative post-TDS cash flow from a Chennai home. Enter your own property value and expected rent — results update immediately, with no sign-up required.";

export const YIELD_BREADCRUMBS: BreadcrumbItem[] = [
  HOME_CRUMB,
  { name: "NRI Property Management", path: NRI_PATH },
  { name: "Rental Yield Calculator", path: YIELD_PATH },
];

export const YIELD_WORKED_EXAMPLE = calculateRentalYield(DEFAULT_YIELD_INPUT);

export const YIELD_FAQS: FaqItem[] = [
  {
    question: "What is the average rental yield in Chennai?",
    answer:
      "There is no single verified citywide rental-yield figure that fits every Chennai home. Gross yield is annual rent divided by property value, so it changes with the purchase price, the rent actually achieved, vacancy and costs. This calculator uses the numbers you enter. Dated rent benchmarks on this page come from vaadagai.homes renter-reported medians as of 16 December 2026 (n=529) and are not a yield statistic.",
  },
  {
    question:
      "How do I calculate net rental income from a Chennai flat as an NRI?",
    answer:
      "Start with expected monthly rent × 12 for gross annual rent. Subtract a vacancy allowance, owner-paid society maintenance, an annual tax/insurance/upkeep buffer, and the RelyBricks management fee (12% of annual rental value, minimum ₹21,000/year + applicable GST). The remainder is illustrative pre-TDS net rental income. Net yield is that amount divided by property value.",
  },
  {
    question: "How much TDS is deducted on rent paid to an NRI?",
    answer:
      "Tenants paying rent to an NRI landlord commonly withhold tax at source. This tool uses 30% as a general illustrative withholding rate, with a note that surcharge and cess may also apply, or 0% if you select a lower-deduction certificate. Confirm the exact current rate, forms and certificate process with a qualified CA. India's Income-tax Act 2025 takes effect on 1 April 2026, so older summaries may be out of date.",
  },
  {
    question: "How is net rental income for an NRI calculated in India?",
    answer:
      "Cash withheld as TDS is not the same as final income-tax liability. Final tax can differ after the standard deduction, municipal tax, eligible interest and any DTAA relief. This calculator shows illustrative TDS as cash withheld at source, then a separate post-TDS cash-flow figure before any later refund or assessment. It is general information only — not tax advice.",
  },
  {
    question: "Does the calculator include the RelyBricks management fee?",
    answer:
      "Yes. The fee is calculated live from the same public formula used on the pricing page: 12% of annual rental value, subject to a minimum of ₹21,000/year + applicable GST. The calculator also shows an illustrative 18% GST amount so you can see fee plus tax as a cash outflow. Vacancy does not reduce the annual management fee during the agreed term.",
  },
  {
    question: "Are the GBP, USD, AED and SGD figures live exchange rates?",
    answer:
      "No. Foreign-currency figures use static indicative rates dated 21 December 2026. They are for illustration only. Verify the live rate with your bank before remitting funds. The calculator does not fetch external FX data.",
  },
];

export const YIELD_RELATED: RelatedLinkItem[] = [
  {
    title: "Property management cost in Chennai",
    description: "How the 12% management fee is calculated, with examples.",
    href: COST_PATH,
  },
  {
    title: "NRI property management in Chennai",
    description: "Local oversight, photos and reporting while you live overseas.",
    href: NRI_PATH,
  },
  {
    title: "Owners in the United Kingdom",
    description: "Chennai property care for UK-based NRIs.",
    href: "/nri-property-management-chennai-uk",
  },
  {
    title: "Owners in the United States",
    description: "Remote oversight across the US–India time gap.",
    href: "/nri-property-management-chennai-usa",
  },
  {
    title: "Owners in the UAE & GCC",
    description: "Local management for owners living in the UAE and wider GCC.",
    href: "/nri-property-management-chennai-uae",
  },
  {
    title: "Owners in Singapore",
    description: "Family homes, vacant-care and photo-documented repairs.",
    href: "/nri-property-management-chennai-singapore",
  },
];

export const YIELD_CITATION = RENT_BENCHMARK_SOURCE.citation;

export function formatWorkedExampleLines() {
  const example = YIELD_WORKED_EXAMPLE;
  if (!example) return [];
  return [
    `Property value ${formatInr(example.propertyValueInr)}; expected rent ${formatInr(example.monthlyRentInr)}/month.`,
    `Gross annual rent = ${formatInr(example.monthlyRentInr)} × 12 = ${formatInr(example.grossAnnualRent)}. Gross yield = ${example.grossYieldPercent}%.`,
    `Vacancy allowance of ${example.vacancyMonths} month reduces collected rent to ${formatInr(example.collectedRent)}.`,
    `Owner-paid maintenance and upkeep = ${formatInr(example.ownerPaidCosts)}. RelyBricks fee = ${formatInr(example.fee.annualManagementFee)} + illustrative 18% GST (${formatInr(example.illustrativeGst)}).`,
    `Pre-TDS net rental income = ${formatInr(example.preTdsNetIncome)}. Net yield = ${example.netYieldPercent}%.`,
    `Illustrative 30% TDS withheld on collected rent = ${formatInr(example.tdsWithheld)}. Post-TDS cash flow = ${formatInr(example.postTdsCashFlow)}.`,
  ];
}
