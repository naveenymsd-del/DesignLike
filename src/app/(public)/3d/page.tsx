import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.threeD);

export default function Page({ searchParams }: PageProps<"/3d">) {
  return <ListingPage config={listings.threeD} searchParams={searchParams} />;
}
