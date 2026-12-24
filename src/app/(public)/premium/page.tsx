import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.premium);

export default function Page({ searchParams }: PageProps<"/premium">) {
  return <ListingPage config={listings.premium} searchParams={searchParams} />;
}
