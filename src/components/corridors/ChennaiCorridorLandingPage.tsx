import Link from "next/link";
import ContentPage from "@/components/content/ContentPage";
import CtaBanner from "@/components/content/CtaBanner";
import FaqList from "@/components/content/FaqList";
import PageHero from "@/components/content/PageHero";
import RelatedLinks from "@/components/content/RelatedLinks";
import Section from "@/components/content/Section";
import StatRow from "@/components/content/StatRow";
import GoogleReviewsSection from "@/components/GoogleReviewsSection";
import JsonLd from "@/components/JsonLd";
import PricingCalculator from "@/components/PricingCalculator";
import { AEO_STATS } from "@/content/aeo-shared";
import {
  PRICING_CALCULATOR_ID,
  RENT_BENCHMARK_ATTRIBUTION,
  corridorFeeForMonthlyRent,
  type ChennaiCorridorPage,
} from "@/data/chennai-corridors";
import {
  getGoogleReviewById,
  NRI_FEATURED_GOOGLE_REVIEW_ID,
  type GooglePlaceSummary,
} from "@/data/google-reviews";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/contact";
import { buildServiceWebPageGraph } from "@/lib/jsonld";
import {
  GST_LABEL,
  MANAGEMENT_FEE_RATE_PERCENT,
  MANAGEMENT_INCLUSIONS,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  PROJECT_MANAGEMENT_FEE_RATE_PERCENT,
  formatInr,
} from "@/lib/pricing";

type ChennaiCorridorLandingPageProps = {
  corridor: ChennaiCorridorPage;
  googlePlace: GooglePlaceSummary;
};

function RentFeeCard({
  label,
  monthlyRent,
}: {
  label: string;
  monthlyRent: number;
}) {
  const fee = corridorFeeForMonthlyRent(monthlyRent);

  return (
    <article className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold text-stone-950">
        {formatInr(monthlyRent)}
        <span className="text-sm font-medium text-stone-500"> / month median rent</span>
      </p>
      <dl className="mt-4 space-y-2 text-sm text-stone-600">
        <div className="flex justify-between gap-4">
          <dt>Annual rental value</dt>
          <dd className="font-medium text-stone-900">{formatInr(fee.annualRentalValue)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>12% calculated fee</dt>
          <dd className="font-medium text-stone-900">{formatInr(fee.calculatedFee)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>RelyBricks annual fee</dt>
          <dd className="font-medium text-stone-900">
            {formatInr(fee.annualManagementFee)} + {GST_LABEL}
          </dd>
        </div>
      </dl>
      {fee.minimumApplied ? (
        <p className="mt-3 text-xs text-stone-500">
          The {formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)} minimum annual fee applies
          at this rent.
        </p>
      ) : null}
    </article>
  );
}

export default function ChennaiCorridorLandingPage({
  corridor,
  googlePlace,
}: ChennaiCorridorLandingPageProps) {
  const featuredReview = getGoogleReviewById(NRI_FEATURED_GOOGLE_REVIEW_ID);

  return (
    <ContentPage breadcrumbs={corridor.breadcrumbs}>
      <JsonLd
        data={buildServiceWebPageGraph({
          ...corridor.service,
          pageName: corridor.metadata.title,
          pageDescription: corridor.metadata.description,
        })}
      />

      <PageHero
        eyebrow={corridor.eyebrow}
        title={corridor.h1}
        answer={corridor.opening}
        supporting={corridor.supporting}
        primaryCta={{
          href: `#${PRICING_CALCULATOR_ID}`,
          label: "Get your fee estimate",
        }}
        secondaryCta={{
          href: CONTACT_PHONE_TEL,
          label: `Call ${CONTACT_PHONE_DISPLAY}`,
        }}
      />

      <Section tone="muted">
        <StatRow
          items={[
            AEO_STATS[0],
            {
              value: `${MANAGEMENT_FEE_RATE_PERCENT}%`,
              label: "Of annual rental value",
              hint: `Minimum ${formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)}/year + ${GST_LABEL}`,
            },
            {
              value: `${PROJECT_MANAGEMENT_FEE_RATE_PERCENT}%`,
              label: "Project fee for major works",
              hint: "Only when you agree works — vendor costs stay separate",
            },
          ]}
        />
        <p className="mt-6 text-sm text-stone-600">
          RelyBricks has 10+ years of experience serving local and overseas owners in
          Chennai. Google rating from the live listing: {googlePlace.rating.toFixed(1)} ·{" "}
          {googlePlace.reviewCount} reviews.
        </p>
      </Section>

      <Section title={corridor.localitiesTitle} intro={corridor.localitiesIntro}>
        <div className="grid gap-4 md:grid-cols-3">
          {corridor.localities.map((locality) => (
            <article
              key={locality.name}
              className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-stone-950">{locality.name}</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">{locality.body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title={corridor.propertyTypesTitle} tone="muted">
        <div className="grid gap-10 lg:grid-cols-2">
          <ul className="space-y-3 text-sm sm:text-base text-stone-600">
            {corridor.propertyTypes.map((item) => (
              <li key={item} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
                {item}
              </li>
            ))}
          </ul>
          <div>
            <h3 className="text-sm font-semibold text-stone-950">
              {corridor.ownerProfileTitle}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              {corridor.ownerProfile}
            </p>
          </div>
        </div>
      </Section>

      <Section title={corridor.upkeepTitle} intro={corridor.upkeepIntro}>
        <div className="grid gap-4 lg:grid-cols-2">
          {corridor.challenges.map((challenge) => (
            <article
              key={challenge.title}
              className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h3 className="text-sm sm:text-base font-semibold text-stone-950">
                {challenge.title}
              </h3>
              <p className="mt-3 text-sm text-stone-600 leading-relaxed">
                {challenge.problem}
              </p>
              <p className="mt-3 text-sm text-stone-700 leading-relaxed">
                {challenge.solution}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {challenge.inclusions.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-600"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section
        title={`${corridor.shortLabel} rent and fee reference`}
        intro={RENT_BENCHMARK_ATTRIBUTION}
        tone="muted"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <RentFeeCard label="2BHK" monthlyRent={corridor.rent.twoBhkMonthly} />
          <RentFeeCard label="3BHK" monthlyRent={corridor.rent.threeBhkMonthly} />
        </div>
        <p className="mt-6 max-w-3xl text-sm text-stone-600 leading-relaxed">
          These figures illustrate the published RelyBricks fee at the corridor median.
          Your invoice uses the actual rental value of your home. Use the calculator
          below for a written estimate.
        </p>
      </Section>

      <Section title="Included in the annual management fee">
        <ul className="grid gap-2 sm:grid-cols-2 text-sm text-stone-600">
          {MANAGEMENT_INCLUSIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section
        id={PRICING_CALCULATOR_ID}
        title="Estimate your annual management fee"
        intro="The live RelyBricks calculator uses the same public fee as the rest of the site. Request a written breakdown and the enquiry follows the existing consultation funnel."
        tone="muted"
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4 text-sm sm:text-base text-stone-600 leading-relaxed">
            <p>
              RelyBricks charges {MANAGEMENT_FEE_RATE_PERCENT}% of annual rental value,
              subject to a minimum annual management fee of{" "}
              {formatInr(MINIMUM_ANNUAL_MANAGEMENT_FEE_INR)} + {GST_LABEL}. There are no
              Basic, Gold or Premium tiers.
            </p>
            <p>
              Tenant sourcing, inspections, maintenance coordination, bills and owner
              reporting are included. Vendor labour, materials, utilities and statutory
              charges are separate. Major works are coordinated at{" "}
              {PROJECT_MANAGEMENT_FEE_RATE_PERCENT}% of project value + {GST_LABEL}.
            </p>
            <p>
              Full examples are on the{" "}
              <Link
                href="/property-management-cost-chennai"
                className="text-accent-700 font-medium hover:text-accent-600"
              >
                property management cost guide
              </Link>
              .
            </p>
          </div>
          <div className="scroll-mt-28">
            <PricingCalculator />
          </div>
        </div>
      </Section>

      {featuredReview ? (
        <Section title="What owners say">
          <GoogleReviewsSection
            variant="featured"
            reviews={[featuredReview]}
            rating={googlePlace.rating}
            reviewCount={googlePlace.reviewCount}
          />
        </Section>
      ) : null}

      <FaqList
        items={corridor.faqs}
        includeSchema
        eyebrow="FAQ"
        title={corridor.faqTitle}
      />

      <Section title="Related pages" tone="muted">
        <RelatedLinks items={corridor.related} />
      </Section>

      <CtaBanner heading={corridor.ctaHeading} text={corridor.ctaText} />
    </ContentPage>
  );
}
