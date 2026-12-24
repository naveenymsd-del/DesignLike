import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.sections);

export default function Page({ searchParams }: PageProps<"/sections">) {
  return <ListingPage config={listings.sections} searchParams={searchParams} />;
}
