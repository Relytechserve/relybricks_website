import { describe, expect, it } from "vitest";
import { convertInrToCurrency, formatCurrencyAmount } from "./fx-rates";
import {
  DEFAULT_YIELD_INPUT,
  ILLUSTRATIVE_GST_RATE,
  ILLUSTRATIVE_NRI_TDS_RATE,
  buildYieldEnquiryMessage,
  calculateRentalYield,
} from "./rental-yield";

describe("calculateRentalYield", () => {
  it("computes the default illustrative example from the published formula", () => {
    const result = calculateRentalYield(DEFAULT_YIELD_INPUT);
    expect(result).not.toBeNull();
    if (!result) return;

    expect(result.grossAnnualRent).toBe(360_000);
    expect(result.vacancyLoss).toBe(15_000);
    expect(result.collectedRent).toBe(345_000);
    expect(result.ownerMaintenanceAnnual).toBe(42_000);
    expect(result.annualUpkeepInr).toBe(15_000);
    expect(result.fee.annualManagementFee).toBe(43_200);
    expect(result.fee.minimumApplied).toBe(false);
    expect(result.illustrativeGst).toBe(Math.round(43_200 * ILLUSTRATIVE_GST_RATE));
    expect(result.managementFeeWithGst).toBe(50_976);
    expect(result.preTdsNetIncome).toBe(237_024);
    expect(result.grossYieldPercent).toBe(4.5);
    expect(result.netYieldPercent).toBe(2.96);
    expect(result.tdsRate).toBe(ILLUSTRATIVE_NRI_TDS_RATE);
    expect(result.tdsWithheld).toBe(103_500);
    expect(result.postTdsCashFlow).toBe(133_524);
  });

  it("applies the ₹21,000 minimum management fee", () => {
    const result = calculateRentalYield({
      ...DEFAULT_YIELD_INPUT,
      monthlyRentInr: 10_000,
      vacancyMonths: 0,
      monthlyMaintenanceInr: 0,
      annualUpkeepInr: 0,
      tdsMode: "lower_deduction_certificate",
    });
    expect(result?.fee.minimumApplied).toBe(true);
    expect(result?.fee.annualManagementFee).toBe(21_000);
    expect(result?.illustrativeGst).toBe(3_780);
  });

  it("does not deduct society maintenance when the tenant pays it", () => {
    const ownerPays = calculateRentalYield(DEFAULT_YIELD_INPUT);
    const tenantPays = calculateRentalYield({
      ...DEFAULT_YIELD_INPUT,
      maintenancePayer: "tenant",
    });
    expect(ownerPays?.ownerMaintenanceAnnual).toBe(42_000);
    expect(tenantPays?.ownerMaintenanceAnnual).toBe(0);
    expect(tenantPays?.preTdsNetIncome).toBe(
      (ownerPays?.preTdsNetIncome ?? 0) + 42_000,
    );
  });

  it("treats a lower-deduction certificate as 0% illustrative TDS", () => {
    const result = calculateRentalYield({
      ...DEFAULT_YIELD_INPUT,
      tdsMode: "lower_deduction_certificate",
    });
    expect(result?.tdsRate).toBe(0);
    expect(result?.tdsWithheld).toBe(0);
    expect(result?.postTdsCashFlow).toBe(result?.preTdsNetIncome);
  });

  it("bases the management fee on expected annual rental value, not vacancy-adjusted collections", () => {
    const occupied = calculateRentalYield({
      ...DEFAULT_YIELD_INPUT,
      vacancyMonths: 0,
    });
    const vacant = calculateRentalYield({
      ...DEFAULT_YIELD_INPUT,
      vacancyMonths: 2,
    });
    expect(occupied?.fee.annualManagementFee).toBe(43_200);
    expect(vacant?.fee.annualManagementFee).toBe(43_200);
    expect(vacant?.collectedRent).toBe(300_000);
  });

  it("returns null for invalid inputs", () => {
    expect(
      calculateRentalYield({ ...DEFAULT_YIELD_INPUT, propertyValueInr: 0 }),
    ).toBeNull();
    expect(
      calculateRentalYield({ ...DEFAULT_YIELD_INPUT, monthlyRentInr: -1 }),
    ).toBeNull();
    expect(
      calculateRentalYield({ ...DEFAULT_YIELD_INPUT, vacancyMonths: 13 }),
    ).toBeNull();
  });
});

describe("FX display helpers", () => {
  it("converts INR with the dated static rates", () => {
    expect(convertInrToCurrency(118_040, "GBP")).toBeCloseTo(1000, 5);
    expect(convertInrToCurrency(92_390, "USD")).toBeCloseTo(1000, 5);
    expect(formatCurrencyAmount(80_000, "INR")).toBe("₹80,000");
  });
});

describe("buildYieldEnquiryMessage", () => {
  it("includes occupancy, yield and TDS notes for the existing enquiry message field", () => {
    const result = calculateRentalYield(DEFAULT_YIELD_INPUT);
    expect(result).not.toBeNull();
    if (!result) return;
    const message = buildYieldEnquiryMessage({
      occupancy: "tenanted",
      result,
      displayCurrency: "GBP",
      tdsMode: "illustrative_30",
      maintenancePayer: "owner",
    });
    expect(message).toContain("Occupancy: tenanted");
    expect(message).toContain("Gross rental yield: 4.5%");
    expect(message).toContain("Display currency: GBP");
    expect(message).toContain("not tax or investment advice");
  });
});
