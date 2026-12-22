import {
  GST_LABEL,
  calculateAnnualManagementFee,
  type AnnualManagementFeeResult,
} from "@/lib/pricing";

/** Illustrative GST rate used only to show fee + tax cash outflow. */
export const ILLUSTRATIVE_GST_RATE = 0.18;

/**
 * Illustrative TDS withholding on rent paid to an NRI.
 * Not tax advice. Confirm current rates, surcharge and cess with a CA.
 */
export const ILLUSTRATIVE_NRI_TDS_RATE = 0.3;

export const PROPERTY_VALUE_MIN_INR = 2_500_000;
export const PROPERTY_VALUE_MAX_INR = 50_000_000;
export const DEFAULT_PROPERTY_VALUE_INR = 8_000_000;
export const DEFAULT_MONTHLY_RENT_INR = 30_000;
export const DEFAULT_VACANCY_MONTHS = 0.5;
export const DEFAULT_MONTHLY_MAINTENANCE_INR = 3_500;
export const DEFAULT_ANNUAL_UPKEEP_INR = 15_000;

export const VACANCY_MONTH_OPTIONS = [0, 0.5, 1, 2] as const;
export type VacancyMonths = (typeof VACANCY_MONTH_OPTIONS)[number];

export type MaintenancePayer = "owner" | "tenant";
export type TdsMode = "illustrative_30" | "lower_deduction_certificate";

export type RentalYieldInput = {
  propertyValueInr: number;
  monthlyRentInr: number;
  vacancyMonths: number;
  monthlyMaintenanceInr: number;
  maintenancePayer: MaintenancePayer;
  annualUpkeepInr: number;
  tdsMode: TdsMode;
};

export type RentalYieldResult = {
  propertyValueInr: number;
  monthlyRentInr: number;
  vacancyMonths: number;
  occupiedMonths: number;
  grossAnnualRent: number;
  vacancyLoss: number;
  collectedRent: number;
  ownerMaintenanceAnnual: number;
  annualUpkeepInr: number;
  ownerPaidCosts: number;
  fee: AnnualManagementFeeResult;
  illustrativeGst: number;
  managementFeeWithGst: number;
  gstLabel: typeof GST_LABEL;
  preTdsNetIncome: number;
  tdsRate: number;
  tdsWithheld: number;
  postTdsCashFlow: number;
  grossYieldPercent: number;
  netYieldPercent: number;
};

function roundInr(amount: number): number {
  return Math.round(amount);
}

function roundPercent(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function isValidVacancyMonths(value: number): value is VacancyMonths {
  return (VACANCY_MONTH_OPTIONS as readonly number[]).includes(value);
}

export function calculateRentalYield(
  input: RentalYieldInput,
): RentalYieldResult | null {
  const {
    propertyValueInr,
    monthlyRentInr,
    vacancyMonths,
    monthlyMaintenanceInr,
    maintenancePayer,
    annualUpkeepInr,
    tdsMode,
  } = input;

  if (
    !Number.isFinite(propertyValueInr) ||
    propertyValueInr <= 0 ||
    !Number.isFinite(monthlyRentInr) ||
    monthlyRentInr <= 0 ||
    !Number.isFinite(vacancyMonths) ||
    vacancyMonths < 0 ||
    vacancyMonths > 12 ||
    !Number.isFinite(monthlyMaintenanceInr) ||
    monthlyMaintenanceInr < 0 ||
    !Number.isFinite(annualUpkeepInr) ||
    annualUpkeepInr < 0
  ) {
    return null;
  }

  const fee = calculateAnnualManagementFee(monthlyRentInr);
  if (!fee) return null;

  const occupiedMonths = 12 - vacancyMonths;
  const grossAnnualRent = roundInr(monthlyRentInr * 12);
  const vacancyLoss = roundInr(monthlyRentInr * vacancyMonths);
  const collectedRent = grossAnnualRent - vacancyLoss;
  const ownerMaintenanceAnnual =
    maintenancePayer === "owner" ? roundInr(monthlyMaintenanceInr * 12) : 0;
  const ownerPaidCosts = ownerMaintenanceAnnual + roundInr(annualUpkeepInr);
  const illustrativeGst = roundInr(fee.annualManagementFee * ILLUSTRATIVE_GST_RATE);
  const managementFeeWithGst = fee.annualManagementFee + illustrativeGst;
  const preTdsNetIncome =
    collectedRent - ownerPaidCosts - managementFeeWithGst;
  const tdsRate =
    tdsMode === "lower_deduction_certificate" ? 0 : ILLUSTRATIVE_NRI_TDS_RATE;
  const tdsWithheld = roundInr(collectedRent * tdsRate);
  const postTdsCashFlow = preTdsNetIncome - tdsWithheld;
  const grossYieldPercent = roundPercent((grossAnnualRent / propertyValueInr) * 100);
  const netYieldPercent = roundPercent((preTdsNetIncome / propertyValueInr) * 100);

  return {
    propertyValueInr,
    monthlyRentInr,
    vacancyMonths,
    occupiedMonths,
    grossAnnualRent,
    vacancyLoss,
    collectedRent,
    ownerMaintenanceAnnual,
    annualUpkeepInr: roundInr(annualUpkeepInr),
    ownerPaidCosts,
    fee,
    illustrativeGst,
    managementFeeWithGst,
    gstLabel: GST_LABEL,
    preTdsNetIncome,
    tdsRate,
    tdsWithheld,
    postTdsCashFlow,
    grossYieldPercent,
    netYieldPercent,
  };
}

export const DEFAULT_YIELD_INPUT: RentalYieldInput = {
  propertyValueInr: DEFAULT_PROPERTY_VALUE_INR,
  monthlyRentInr: DEFAULT_MONTHLY_RENT_INR,
  vacancyMonths: DEFAULT_VACANCY_MONTHS,
  monthlyMaintenanceInr: DEFAULT_MONTHLY_MAINTENANCE_INR,
  maintenancePayer: "owner",
  annualUpkeepInr: DEFAULT_ANNUAL_UPKEEP_INR,
  tdsMode: "illustrative_30",
};

export function buildYieldEnquiryMessage(options: {
  occupancy: "tenanted" | "vacant";
  result: RentalYieldResult;
  displayCurrency: string;
  tdsMode: TdsMode;
  maintenancePayer: MaintenancePayer;
}): string {
  const { occupancy, result, displayCurrency, tdsMode, maintenancePayer } =
    options;
  const tdsLabel =
    tdsMode === "lower_deduction_certificate"
      ? "0% illustrative (lower-deduction certificate selected)"
      : "30% illustrative NRI TDS";

  return [
    "Chennai NRI rental yield calculator enquiry",
    `Occupancy: ${occupancy}`,
    `Property value (INR): ${result.propertyValueInr}`,
    `Expected monthly rent (INR): ${result.monthlyRentInr}`,
    `Vacancy allowance (months/year): ${result.vacancyMonths}`,
    `Maintenance payer: ${maintenancePayer}`,
    `Owner-paid maintenance + upkeep (INR/year): ${result.ownerPaidCosts}`,
    `Gross annual rent (INR): ${result.grossAnnualRent}`,
    `Gross rental yield: ${result.grossYieldPercent}%`,
    `RelyBricks management fee (INR/year): ${result.fee.annualManagementFee} + ${result.gstLabel}`,
    `Illustrative GST at 18% (INR): ${result.illustrativeGst}`,
    `Pre-TDS net rental income (INR): ${result.preTdsNetIncome}`,
    `Net yield: ${result.netYieldPercent}%`,
    `TDS assumption: ${tdsLabel}`,
    `Illustrative TDS withheld (INR): ${result.tdsWithheld}`,
    `Illustrative post-TDS cash flow (INR): ${result.postTdsCashFlow}`,
    `Display currency: ${displayCurrency}`,
    "Figures are illustrative estimates, not tax or investment advice.",
  ].join("\n");
}
