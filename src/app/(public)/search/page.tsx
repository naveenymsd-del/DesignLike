import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.search);

export default function Page({ searchParams }: PageProps<"/search">) {
  return <ListingPage config={listings.search} searchParams={searchParams} />;
}
