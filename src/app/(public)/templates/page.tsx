import { ListingPage, listingMetadata } from "@/features/catalog/listing-page";
import { listings } from "@/features/catalog/listings";

export const metadata = listingMetadata(listings.templates);

export default function Page({ searchParams }: PageProps<"/templates">) {
  return <ListingPage config={listings.templates} searchParams={searchParams} />;
}
