import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.free);

export default function Page({ searchParams }: PageProps<"/free">) {
  return <ListingPage config={listings.free} searchParams={searchParams} />;
}
