import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.uiComponents);

export default function Page({ searchParams }: PageProps<"/ui-components">) {
  return <ListingPage config={listings.uiComponents} searchParams={searchParams} />;
}
