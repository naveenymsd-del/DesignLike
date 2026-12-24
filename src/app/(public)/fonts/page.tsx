import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.fonts);

export default function Page({ searchParams }: PageProps<"/fonts">) {
  return <ListingPage config={listings.fonts} searchParams={searchParams} />;
}
