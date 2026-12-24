import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.components);

export default function Page({ searchParams }: PageProps<"/components">) {
  return <ListingPage config={listings.components} searchParams={searchParams} />;
}
