import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.backgrounds);

export default function Page({ searchParams }: PageProps<"/backgrounds">) {
  return <ListingPage config={listings.backgrounds} searchParams={searchParams} />;
}
