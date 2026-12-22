import NriCountryLandingPage from "@/components/nri/NriCountryLandingPage";
import { NRI_COUNTRY_PAGES } from "@/data/nri-countries";
import { getGooglePlaceSummary } from "@/lib/google-place-summary";
import { createPageMetadata } from "@/lib/seo";

const country = NRI_COUNTRY_PAGES.singapore;

export const metadata = createPageMetadata(country.metadata);

/** Matches GOOGLE_PLACE_REVALIDATE_SECONDS. ISR even before the Places key is set. */
export const revalidate = 21600;

export default async function NriPropertyManagementChennaiSingaporePage() {
  const googlePlace = await getGooglePlaceSummary();
  return <NriCountryLandingPage country={country} googlePlace={googlePlace} />;
}
