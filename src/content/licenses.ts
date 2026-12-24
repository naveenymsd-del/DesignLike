import type { LicenseType } from "@/types/catalog";

export const licenses: Record<LicenseType, { name: string; short: string; points: string[] }> = {
  "dl-free": {
    name: "DesignLike free licence",
    short: "Use it in personal and commercial projects. Don't resell or redistribute the resource itself.",
    points: [
      "Use in unlimited personal and commercial end products.",
      "Modify it as much as you like.",
      "Attribution appreciated, not required.",
      "Don't resell, sublicense or redistribute the resource (or a lightly modified copy) as a resource, template or library.",
    ],
  },
  "dl-standard": {
    name: "DesignLike standard licence",
    short: "One end product per purchase, for yourself or a client. No resale as a resource.",
    points: [
      "Use in one end product (one website, app or campaign) for yourself or one client.",
      "Modify freely; the end product can be commercial and sold to end users.",
      "Buy again for each additional end product.",
      "Don't resell, sublicense or redistribute the resource itself, or include it in templates, themes or UI kits for sale.",
    ],
  },
  "dl-extended": {
    name: "DesignLike extended licence",
    short: "Reserved for a future release. Not on sale yet.",
    points: ["Not currently offered. When it launches it will cover unlimited end products, still without resale of the resource itself."],
  },
};
