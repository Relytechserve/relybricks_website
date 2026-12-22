import Link from "next/link";
import ContentPage from "@/components/content/ContentPage";
import CtaBanner from "@/components/content/CtaBanner";
import FaqList from "@/components/content/FaqList";
import PageHero from "@/components/content/PageHero";
import RelatedLinks from "@/components/content/RelatedLinks";
import Section from "@/components/content/Section";
import JsonLd from "@/components/JsonLd";
import RentalYieldCalculator from "@/components/RentalYieldCalculator";
import {
  YIELD_BREADCRUMBS,
  YIELD_FAQS,
  YIELD_H1,
  YIELD_METADATA,
  YIELD_OPENING,
  YIELD_PATH,
  YIELD_RELATED,
  formatWorkedExampleLines,
} from "@/content/chennai-nri-rental-yield-calculator";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/contact";
import { FX_RATES_AS_OF_LABEL, FX_RATES_SOURCE_NOTE } from "@/lib/fx-rates";
import { buildWebApplication } from "@/lib/jsonld";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(YIELD_METADATA);

export default function ChennaiNriRentalYieldCalculatorPage() {
  const workedExample = formatWorkedExampleLines();

  return (
    <ContentPage breadcrumbs={YIELD_BREADCRUMBS}>
      <JsonLd
        data={buildWebApplication({
          name: "Chennai NRI Rental Yield & Net Income Calculator",
          description: YIELD_METADATA.description,
          path: YIELD_PATH,
        })}
      />
      <PageHero
        eyebrow="Free tool · NRI owners · Chennai"
        title={YIELD_H1}
        answer={YIELD_OPENING}
        supporting="Illustrative estimates only. Not tax, legal or investment advice. Consult a qualified CA/CPA, and note India's Income-tax Act 2025 changes from 1 April 2026."
        primaryCta={{ href: "#yield-calculator", label: "Open the calculator" }}
        secondaryCta={{ href: CONTACT_PHONE_TEL, label: `Call ${CONTACT_PHONE_DISPLAY}` }}
      />

      <section className="pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RentalYieldCalculator />
        </div>
      </section>

      <Section
        title="How gross vs net rental yield works for NRIs in Chennai"
        width="prose"
      >
        <div className="space-y-4 text-sm sm:text-base text-stone-600 leading-relaxed">
          <p>
            <strong className="text-stone-800">Gross rental yield</strong> = gross
            annual rent ÷ property value × 100. Gross annual rent is expected
            monthly rent × 12, before vacancy or costs.
          </p>
          <p>
            <strong className="text-stone-800">Net rental yield</strong> uses
            pre-TDS net rental income ÷ property value × 100. Pre-TDS net income
            starts from collected rent after vacancy, then subtracts owner-paid
            maintenance and upkeep, and the RelyBricks management fee plus
            applicable GST.
          </p>
          <p>
            The management fee follows the public formula on the{" "}
            <Link
              href="/property-management-cost-chennai"
              className="text-accent-700 font-medium hover:text-accent-600"
            >
              property management cost page
            </Link>
            : 12% of annual rental value, minimum ₹21,000/year + applicable GST.
            Vacancy does not reduce that annual fee during the agreed term.
          </p>
        </div>
        {workedExample.length > 0 ? (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-base font-semibold text-stone-900">
              Worked example using the same formula
            </h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-stone-600 leading-relaxed">
              {workedExample.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-stone-500">
              This example uses the calculator defaults. Change any input above
              to recompute your own figures.
            </p>
          </div>
        ) : null}
      </Section>

      <Section
        title="TDS withheld vs final tax"
        tone="muted"
        width="prose"
      >
        <div className="space-y-4 text-sm sm:text-base text-stone-600 leading-relaxed">
          <p>
            For many NRI landlords, the tenant withholds tax when paying rent.
            That withholding is a cash-flow event: less money is remitted now.
            It is not automatically the same as the tax finally due after you
            file a return.
          </p>
          <p>
            Final liability can differ after the standard deduction, municipal
            tax, eligible interest and any DTAA relief. A lower-deduction
            certificate can also change the amount withheld. This calculator
            therefore shows TDS separately from pre-TDS net rental income.
          </p>
          <p className="font-semibold text-stone-900">
            General information only — not tax or investment advice. Consult a
            qualified CA/CPA (and note India&apos;s Income-tax Act 2025 changes
            from 1 April 2026).
          </p>
          <p className="text-xs text-stone-500">
            {FX_RATES_SOURCE_NOTE}. Static display rates as of {FX_RATES_AS_OF_LABEL}.
          </p>
        </div>
      </Section>

      <FaqList
        items={YIELD_FAQS}
        includeSchema
        eyebrow="FAQ"
        title="Questions owners ask about Chennai rental yield"
      />

      <Section title="Related reading" tone="muted">
        <RelatedLinks items={YIELD_RELATED} />
      </Section>

      <CtaBanner
        heading="Want a local team to manage the rent, tenant and reporting?"
        text="Share whether the home is tenanted or vacant. RelyBricks can propose a written management plan within one business day."
      />
    </ContentPage>
  );
}
