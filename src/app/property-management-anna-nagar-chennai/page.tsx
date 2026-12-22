import ChennaiCorridorLandingPage from "@/components/corridors/ChennaiCorridorLandingPage";
import { CHENNAI_CORRIDOR_PAGES } from "@/data/chennai-corridors";
import { getGooglePlaceSummary } from "@/lib/google-place-summary";
import { createPageMetadata } from "@/lib/seo";

const corridor = CHENNAI_CORRIDOR_PAGES["anna-nagar"];

export const metadata = createPageMetadata(corridor.metadata);

/** Matches GOOGLE_PLACE_REVALIDATE_SECONDS. ISR even before the Places key is set. */
export const revalidate = 21600;

export default async function PropertyManagementAnnaNagarChennaiPage() {
  const googlePlace = await getGooglePlaceSummary();
  return <ChennaiCorridorLandingPage corridor={corridor} googlePlace={googlePlace} />;
}
