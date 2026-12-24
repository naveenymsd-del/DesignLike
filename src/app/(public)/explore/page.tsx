import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.explore);

export default function Page({ searchParams }: PageProps<"/explore">) {
  return <ListingPage config={listings.explore} searchParams={searchParams} />;
}
