"use client";

import { useId, useMemo, useState } from "react";
import EnquiryHoneypot from "@/components/EnquiryHoneypot";
import {
  ALL_RENT_BENCHMARKS,
  RENT_BENCHMARK_SOURCE,
} from "@/data/chennai-rent-benchmarks";
import {
  CURRENCY_LABELS,
  DISPLAY_CURRENCIES,
  FX_RATES_AS_OF_LABEL,
  FX_RATES_SOURCE_NOTE,
  INR_PER_UNIT,
  formatCurrencyAmount,
  type DisplayCurrency,
} from "@/lib/fx-rates";
import {
  GST_LABEL,
  MANAGEMENT_FEE_RATE_PERCENT,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  formatInr,
} from "@/lib/pricing";
import {
  DEFAULT_ANNUAL_UPKEEP_INR,
  DEFAULT_MONTHLY_MAINTENANCE_INR,
  DEFAULT_MONTHLY_RENT_INR,
  DEFAULT_PROPERTY_VALUE_INR,
  DEFAULT_VACANCY_MONTHS,
  ILLUSTRATIVE_GST_RATE,
  PROPERTY_VALUE_MAX_INR,
  PROPERTY_VALUE_MIN_INR,
  VACANCY_MONTH_OPTIONS,
  buildYieldEnquiryMessage,
  calculateRentalYield,
  type MaintenancePayer,
  type TdsMode,
  type VacancyMonths,
} from "@/lib/rental-yield";
import { submitWebsiteEnquiry } from "@/lib/submit-enquiry";

function parseAmount(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : NaN;
}

function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

type Occupancy = "tenanted" | "vacant";

export default function RentalYieldCalculator() {
  const inputId = useId();
  const [propertyValueInput, setPropertyValueInput] = useState(
    String(DEFAULT_PROPERTY_VALUE_INR),
  );
  const [monthlyRentInput, setMonthlyRentInput] = useState(
    String(DEFAULT_MONTHLY_RENT_INR),
  );
  const [vacancyMonths, setVacancyMonths] = useState<VacancyMonths>(
    DEFAULT_VACANCY_MONTHS,
  );
  const [maintenanceInput, setMaintenanceInput] = useState(
    String(DEFAULT_MONTHLY_MAINTENANCE_INR),
  );
  const [maintenancePayer, setMaintenancePayer] =
    useState<MaintenancePayer>("owner");
  const [upkeepInput, setUpkeepInput] = useState(String(DEFAULT_ANNUAL_UPKEEP_INR));
  const [tdsMode, setTdsMode] = useState<TdsMode>("illustrative_30");
  const [currency, setCurrency] = useState<DisplayCurrency>("INR");
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStatus, setLeadStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [occupancy, setOccupancy] = useState<Occupancy>("tenanted");

  const propertyValue = parseAmount(propertyValueInput);
  const monthlyRent = parseAmount(monthlyRentInput);
  const monthlyMaintenance = parseAmount(maintenanceInput);
  const annualUpkeep = parseAmount(upkeepInput);

  const result = useMemo(
    () =>
      calculateRentalYield({
        propertyValueInr: propertyValue,
        monthlyRentInr: monthlyRent,
        vacancyMonths,
        monthlyMaintenanceInr: Number.isFinite(monthlyMaintenance)
          ? monthlyMaintenance
          : 0,
        maintenancePayer,
        annualUpkeepInr: Number.isFinite(annualUpkeep) ? annualUpkeep : 0,
        tdsMode,
      }),
    [
      propertyValue,
      monthlyRent,
      vacancyMonths,
      monthlyMaintenance,
      maintenancePayer,
      annualUpkeep,
      tdsMode,
    ],
  );

  function applyBenchmark(monthlyRentInr: number) {
    setMonthlyRentInput(String(monthlyRentInr));
    const calculator = document.getElementById("yield-calculator");
    if (calculator && typeof calculator.scrollIntoView === "function") {
      calculator.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  async function handleLeadSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!result) return;

    setLeadStatus("loading");
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("source", "yield_calculator");
    formData.set("monthly_rental_value", String(result.monthlyRentInr));
    formData.set("annual_rental_value", String(result.fee.annualRentalValue));
    formData.set(
      "estimated_annual_management_fee",
      String(result.fee.annualManagementFee),
    );
    formData.set("minimum_applied", result.fee.minimumApplied ? "yes" : "no");
    formData.set(
      "message",
      buildYieldEnquiryMessage({
        occupancy,
        result,
        displayCurrency: currency,
        tdsMode,
        maintenancePayer,
      }),
    );

    try {
      const name = String(formData.get("name") || "Yield estimate");
      await submitWebsiteEnquiry(formData, {
        subject: `${name} - RelyBricks rental yield estimate`,
      });
      setLeadStatus("success");
      form.reset();
    } catch {
      setLeadStatus("error");
    }
  }

  const money = (amount: number) => formatCurrencyAmount(amount, currency);

  return (
    <div id="yield-calculator" className="scroll-mt-28 space-y-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700">
            Free calculator · illustrative estimates
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-stone-950">
            Enter your Chennai property figures
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Results stay visible without sharing contact details. Figures are
            planning estimates, not a quote, valuation or tax computation.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor={`${inputId}-value`}
                className="block text-sm font-semibold text-stone-900"
              >
                Property value (INR)
              </label>
              <input
                id={`${inputId}-value`}
                type="range"
                min={PROPERTY_VALUE_MIN_INR}
                max={PROPERTY_VALUE_MAX_INR}
                step={100_000}
                value={
                  Number.isFinite(propertyValue)
                    ? Math.min(
                        PROPERTY_VALUE_MAX_INR,
                        Math.max(PROPERTY_VALUE_MIN_INR, propertyValue),
                      )
                    : DEFAULT_PROPERTY_VALUE_INR
                }
                onChange={(e) => setPropertyValueInput(e.target.value)}
                className="mt-3 w-full accent-accent-600"
              />
              <input
                type="number"
                inputMode="numeric"
                min={PROPERTY_VALUE_MIN_INR}
                max={PROPERTY_VALUE_MAX_INR}
                step={100_000}
                value={propertyValueInput}
                onChange={(e) => setPropertyValueInput(e.target.value)}
                className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
              <p className="mt-2 text-xs text-stone-500">
                Range ₹25 lakh to ₹5 crore. Default ₹80,00,000.
              </p>
            </div>

            <div>
              <label
                htmlFor={`${inputId}-rent`}
                className="block text-sm font-semibold text-stone-900"
              >
                Expected monthly rent (INR)
              </label>
              <input
                id={`${inputId}-rent`}
                type="number"
                inputMode="numeric"
                min={1}
                step={500}
                value={monthlyRentInput}
                onChange={(e) => setMonthlyRentInput(e.target.value)}
                className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
              <p className="mt-2 text-xs text-stone-500">
                Default ₹30,000. Corridor presets below are dated benchmarks you
                can edit.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ALL_RENT_BENCHMARKS.map((benchmark) => (
                  <button
                    key={benchmark.id}
                    type="button"
                    onClick={() => applyBenchmark(benchmark.monthlyRentInr)}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-accent-300 hover:bg-accent-50"
                  >
                    {benchmark.label}: {formatInr(benchmark.monthlyRentInr)}
                  </button>
                ))}
              </div>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-stone-900">
                Occupancy / vacancy allowance
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {VACANCY_MONTH_OPTIONS.map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setVacancyMonths(months)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      vacancyMonths === months
                        ? "bg-stone-900 text-white"
                        : "border border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    {months} {months === 1 ? "month" : "months"} vacant
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor={`${inputId}-maint`}
                className="block text-sm font-semibold text-stone-900"
              >
                Monthly society maintenance / HOA (INR)
              </label>
              <input
                id={`${inputId}-maint`}
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={maintenanceInput}
                onChange={(e) => setMaintenanceInput(e.target.value)}
                className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMaintenancePayer("owner")}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    maintenancePayer === "owner"
                      ? "bg-stone-900 text-white"
                      : "border border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  Owner pays maintenance
                </button>
                <button
                  type="button"
                  onClick={() => setMaintenancePayer("tenant")}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    maintenancePayer === "tenant"
                      ? "bg-stone-900 text-white"
                      : "border border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  Tenant pays maintenance
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor={`${inputId}-upkeep`}
                className="block text-sm font-semibold text-stone-900"
              >
                Annual property tax / insurance / minor upkeep buffer (INR)
              </label>
              <input
                id={`${inputId}-upkeep`}
                type="number"
                inputMode="numeric"
                min={0}
                step={500}
                value={upkeepInput}
                onChange={(e) => setUpkeepInput(e.target.value)}
                className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-stone-900">
                NRI TDS on rent
              </legend>
              <p className="mt-1 text-xs text-stone-500">
                General illustrative estimate — not tax advice. Confirm current
                rates and forms with your CA, including Income-tax Act 2025
                changes from 1 April 2026.
              </p>
              <div className="mt-3 space-y-2">
                <label className="flex items-start gap-2 text-sm text-stone-700">
                  <input
                    type="radio"
                    name={`${inputId}-tds`}
                    checked={tdsMode === "illustrative_30"}
                    onChange={() => setTdsMode("illustrative_30")}
                    className="mt-1"
                  />
                  <span>
                    Illustrative 30% TDS withheld, plus applicable surcharge/cess
                    (not modelled here)
                  </span>
                </label>
                <label className="flex items-start gap-2 text-sm text-stone-700">
                  <input
                    type="radio"
                    name={`${inputId}-tds`}
                    checked={tdsMode === "lower_deduction_certificate"}
                    onChange={() => setTdsMode("lower_deduction_certificate")}
                    className="mt-1"
                  />
                  <span>
                    0% if you hold a lower-deduction certificate (Section 197 /
                    Income-tax Act equivalent)
                  </span>
                </label>
              </div>
            </fieldset>

            <div>
              <label
                htmlFor={`${inputId}-currency`}
                className="block text-sm font-semibold text-stone-900"
              >
                Display currency
              </label>
              <select
                id={`${inputId}-currency`}
                value={currency}
                onChange={(e) => setCurrency(e.target.value as DisplayCurrency)}
                className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              >
                {DISPLAY_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_LABELS[code]}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-stone-500">
                {FX_RATES_SOURCE_NOTE}. Static rates as of {FX_RATES_AS_OF_LABEL}
                {currency !== "INR"
                  ? ` · 1 ${currency} = ₹${INR_PER_UNIT[currency].toFixed(2)}`
                  : ""}
                .
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-accent-200 bg-accent-50/50 p-6 pb-32 pr-24 shadow-sm sm:p-8 sm:pb-32 sm:pr-8 lg:sticky lg:top-28 lg:max-h-[calc(100vh-7.5rem)] lg:self-start lg:overflow-y-auto lg:pb-8 lg:pr-40">
          {result ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700">
                Live estimate
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-xs font-medium text-stone-500">
                    Gross annual rent
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-stone-950">
                    {money(result.grossAnnualRent)}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    Gross yield {formatPercent(result.grossYieldPercent)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-xs font-medium text-stone-500">
                    Pre-TDS net rental income
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-stone-950">
                    {money(result.preTdsNetIncome)}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    Net yield {formatPercent(result.netYieldPercent)}
                  </p>
                </div>
              </div>

              <dl className="mt-6 space-y-2 text-sm text-stone-700">
                <div className="flex justify-between gap-4">
                  <dt>Gross rent</dt>
                  <dd className="whitespace-nowrap font-medium text-stone-900">
                    {money(result.grossAnnualRent)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Minus vacancy ({result.vacancyMonths} months)</dt>
                  <dd className="whitespace-nowrap font-medium text-stone-900">
                    −{money(result.vacancyLoss)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Minus owner-paid maintenance & upkeep</dt>
                  <dd className="whitespace-nowrap font-medium text-stone-900">
                    −{money(result.ownerPaidCosts)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>
                    Minus RelyBricks fee ({MANAGEMENT_FEE_RATE_PERCENT}% /{" "}
                    {formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)} min + GST)
                  </dt>
                  <dd className="whitespace-nowrap font-medium text-stone-900">
                    −{money(result.managementFeeWithGst)}
                  </dd>
                </div>
                <div className="rounded-lg bg-white/80 px-3 py-2 text-xs text-stone-600">
                  Management fee {formatInr(result.fee.annualManagementFee)} +{" "}
                  {GST_LABEL}. Illustrative GST at{" "}
                  {Math.round(ILLUSTRATIVE_GST_RATE * 100)}% ={" "}
                  {formatInr(result.illustrativeGst)}.
                  {result.fee.minimumApplied
                    ? " Minimum annual management fee applies."
                    : ""}
                </div>
                <div className="flex justify-between gap-4 border-t border-accent-200 pt-3 font-semibold text-stone-950">
                  <dt>Pre-TDS net rental income</dt>
                  <dd className="whitespace-nowrap">{money(result.preTdsNetIncome)}</dd>
                </div>
              </dl>

              <div className="mt-6 rounded-2xl bg-stone-900 p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">
                  Illustrative post-TDS cash flow
                </p>
                <p className="mt-2 font-display text-3xl font-bold">
                  {formatInr(result.postTdsCashFlow)}
                </p>
                {currency !== "INR" ? (
                  <p className="mt-1 text-sm text-stone-300">
                    About {money(result.postTdsCashFlow)} at the dated indicative
                    rate
                  </p>
                ) : null}
                <p className="mt-3 text-xs leading-relaxed text-stone-300">
                  TDS withheld at source: {formatInr(result.tdsWithheld)}
                  {currency !== "INR"
                    ? ` (about ${money(result.tdsWithheld)})`
                    : ""}{" "}
                  ({Math.round(result.tdsRate * 100)}%). This is cash withheld,
                  not your final income-tax liability. Final tax can differ after
                  standard deduction, municipal tax, interest and DTAA relief.
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone-600">
              Enter a property value and monthly rent above zero to see the
              estimate.
            </p>
          )}

          {result ? (
            <div className="mt-8 border-t border-accent-200 pt-6">
              {!leadOpen ? (
                <div className="space-y-3">
                  <p className="text-sm text-stone-600">
                    Optional: ask for a personalised breakdown. The calculator
                    stays free either way. The email covers the management fee
                    calculation; our team follows up with property-specific rent
                    guidance within 1 business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLeadOpen(true)}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-accent-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-500/25 hover:bg-accent-700 transition-colors"
                  >
                    Get a personalised breakdown &amp; free consultation
                  </button>
                </div>
              ) : leadStatus === "success" ? (
                <p className="rounded-xl bg-white px-4 py-3 text-sm text-accent-800">
                  Thank you — we&apos;ve received your details and our team will
                  get back to you within 1 business day with your personalised
                  breakdown.
                </p>
              ) : (
                <form onSubmit={handleLeadSubmit} className="relative space-y-4">
                  <EnquiryHoneypot id={`${inputId}-company`} />
                  <p className="text-sm font-semibold text-stone-900">
                    Get your personalised breakdown
                  </p>
                  {leadStatus === "error" ? (
                    <p className="text-sm text-red-600">
                      Something went wrong. Please try again or email
                      info@relybricks.com.
                    </p>
                  ) : null}
                  <div>
                    <label
                      htmlFor={`${inputId}-name`}
                      className="block text-xs font-medium text-stone-700"
                    >
                      Name
                    </label>
                    <input
                      id={`${inputId}-name`}
                      name="name"
                      type="text"
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${inputId}-email`}
                      className="block text-xs font-medium text-stone-700"
                    >
                      Email
                    </label>
                    <input
                      id={`${inputId}-email`}
                      name="email"
                      type="email"
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${inputId}-phone`}
                      className="block text-xs font-medium text-stone-700"
                    >
                      Phone / WhatsApp{" "}
                      <span className="text-stone-400">(optional)</span>
                    </label>
                    <input
                      id={`${inputId}-phone`}
                      name="phone"
                      type="tel"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${inputId}-location`}
                      className="block text-xs font-medium text-stone-700"
                    >
                      Property location in Chennai
                    </label>
                    <input
                      id={`${inputId}-location`}
                      name="property_location"
                      type="text"
                      required
                      placeholder="e.g. Adyar, Chennai"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
                    />
                  </div>
                  <fieldset>
                    <legend className="text-xs font-medium text-stone-700">
                      Occupancy
                    </legend>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOccupancy("tenanted")}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          occupancy === "tenanted"
                            ? "bg-stone-900 text-white"
                            : "border border-stone-200 bg-white text-stone-700"
                        }`}
                      >
                        Tenanted
                      </button>
                      <button
                        type="button"
                        onClick={() => setOccupancy("vacant")}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          occupancy === "vacant"
                            ? "bg-stone-900 text-white"
                            : "border border-stone-200 bg-white text-stone-700"
                        }`}
                      >
                        Vacant
                      </button>
                    </div>
                  </fieldset>
                  <button
                    type="submit"
                    disabled={leadStatus === "loading"}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-accent-600 px-5 py-3 text-sm font-semibold text-white hover:bg-accent-700 disabled:opacity-70"
                  >
                    {leadStatus === "loading"
                      ? "Sending…"
                      : "Request my personalised estimate"}
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-stone-950">
          Dated 2026 Chennai rent benchmarks
        </h2>
        <p className="mt-3 text-sm text-stone-600 leading-relaxed">
          {RENT_BENCHMARK_SOURCE.citation} These are renter-reported medians, not
          RelyBricks asking rents or guaranteed figures. Click a row to load the
          rent into the calculator, then edit it if your flat is different.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm border border-stone-200 rounded-2xl overflow-hidden">
            <caption className="sr-only">
              Dated December 2026 Chennai rent medians from vaadagai.homes
            </caption>
            <thead className="bg-stone-100 text-stone-800">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Benchmark
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Median monthly rent
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Sample
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Use in calculator
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {ALL_RENT_BENCHMARKS.map((benchmark) => (
                <tr key={benchmark.id}>
                  <td className="px-4 py-3">{benchmark.label}</td>
                  <td className="px-4 py-3 font-medium text-stone-900">
                    {formatInr(benchmark.monthlyRentInr)}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {benchmark.sampleNote}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => applyBenchmark(benchmark.monthlyRentInr)}
                      className="text-sm font-semibold text-accent-700 hover:text-accent-600"
                    >
                      Load {formatInr(benchmark.monthlyRentInr)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-stone-500">
          Source:{" "}
          <a
            href={RENT_BENCHMARK_SOURCE.url}
            className="text-accent-700 font-medium hover:text-accent-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            {RENT_BENCHMARK_SOURCE.reportTitle}, {RENT_BENCHMARK_SOURCE.name}
          </a>
          , as of {RENT_BENCHMARK_SOURCE.asOfLabel}, n=
          {RENT_BENCHMARK_SOURCE.sampleSize}.
        </p>
      </div>
    </div>
  );
}
