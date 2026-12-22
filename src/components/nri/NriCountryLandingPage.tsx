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
  TAX_DISCLAIMER,
  type NriCountryPage,
} from "@/data/nri-countries";
import {
  getGoogleReviewById,
  NRI_FEATURED_GOOGLE_REVIEW_ID,
  type GooglePlaceSummary,
} from "@/data/google-reviews";
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_HREF,
} from "@/lib/contact";
import { buildServiceWebPageGraph } from "@/lib/jsonld";
import {
  GST_LABEL,
  MANAGEMENT_FEE_RATE_PERCENT,
  MANAGEMENT_INCLUSIONS,
  MINIMUM_ANNUAL_MANAGEMENT_FEE_INR,
  PROJECT_MANAGEMENT_FEE_RATE_PERCENT,
  formatInr,
} from "@/lib/pricing";

type NriCountryLandingPageProps = {
  country: NriCountryPage;
  googlePlace: GooglePlaceSummary;
};

export default function NriCountryLandingPage({
  country,
  googlePlace,
}: NriCountryLandingPageProps) {
  const featuredReview = getGoogleReviewById(NRI_FEATURED_GOOGLE_REVIEW_ID);

  return (
    <ContentPage breadcrumbs={country.breadcrumbs}>
      <JsonLd
        data={buildServiceWebPageGraph({
          ...country.service,
          pageName: country.metadata.title,
          pageDescription: country.metadata.description,
        })}
      />

      <PageHero
        eyebrow={country.eyebrow}
        title={country.h1}
        answer={country.opening}
        supporting={country.supporting}
        primaryCta={{
          href: `#${PRICING_CALCULATOR_ID}`,
          label: "Get your fee estimate",
        }}
        secondaryCta={
          country.showWhatsApp
            ? { href: CONTACT_WHATSAPP_HREF, label: "WhatsApp for a callback" }
            : {
                href: CONTACT_PHONE_TEL,
                label: `Call ${CONTACT_PHONE_DISPLAY}`,
              }
        }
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
          Google rating from the live RelyBricks listing: {googlePlace.rating.toFixed(1)} ·{" "}
          {googlePlace.reviewCount} reviews.
        </p>
        {country.founderNote ? (
          <p className="mt-4 max-w-3xl text-sm sm:text-base text-stone-600 leading-relaxed">
            {country.founderNote}
          </p>
        ) : null}
      </Section>

      <Section title={country.challengesTitle} intro={country.challengesIntro}>
        <div className="grid gap-4 lg:grid-cols-2">
          {country.challenges.map((challenge) => (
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
        <div className="mt-10">
          <h3 className="text-sm font-semibold text-stone-950">
            Included in the annual management fee
          </h3>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-stone-600">
            {MANAGEMENT_INCLUSIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </Section>

      {country.taxTitle && country.taxBody ? (
        <Section title={country.taxTitle} tone="muted" width="prose">
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            {country.taxBody}
          </p>
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-stone-700 leading-relaxed">
            {country.taxDisclaimer ?? TAX_DISCLAIMER}
          </p>
        </Section>
      ) : null}

      <Section
        id={PRICING_CALCULATOR_ID}
        title="Estimate your annual management fee"
        intro="The live RelyBricks calculator uses the same public fee as the rest of the site. Request a written breakdown and the enquiry follows the existing consultation funnel."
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

      <Section title={country.marketsTitle} intro={country.marketsIntro} tone="muted">
        <div className="grid gap-4 md:grid-cols-2">
          {country.markets.map((market) => (
            <article
              key={market.name}
              className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-stone-950">{market.name}</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">{market.body}</p>
            </article>
          ))}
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
        items={country.faqs}
        includeSchema
        eyebrow="FAQ"
        title={country.faqTitle}
        intro={
          country.taxTitle
            ? "Tax and regulatory answers on this page are general information only. Consult a qualified chartered accountant or tax advisor."
            : undefined
        }
      />

      <Section title="Related pages" tone="muted">
        <RelatedLinks items={country.related} />
      </Section>

      <CtaBanner
        heading={country.ctaHeading}
        text={country.ctaText}
        showWhatsApp={country.showWhatsApp}
      />
    </ContentPage>
  );
}
