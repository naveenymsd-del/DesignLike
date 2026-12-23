export interface CreatorProfile {
  slug: string;
  name: string;
  role: string;
  bio: string;
  location: string;
  website?: string;
  /** DesignLike's in-house studio account owns all launch catalogue items. */
  isStudio: boolean;
}

export const creators: CreatorProfile[] = [
  {
    slug: "designlike-studio",
    name: "DesignLike Studio",
    role: "In-house design and engineering",
    bio: "The studio behind DesignLike's launch catalogue. Every component, background, prompt and concept here was designed and coded from scratch for this library.",
    location: "Remote",
    isStudio: true,
  },
];

export const studio = { slug: "designlike-studio", name: "DesignLike Studio" } as const;

export function getCreator(slug: string) {
  return creators.find((c) => c.slug === slug);
}
