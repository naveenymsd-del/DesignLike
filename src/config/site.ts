export const site = {
  name: "DesignLike",
  tagline: "Design beyond the expected.",
  description:
    "Original interfaces, live animated components, cinematic backgrounds and structured AI prompts for your next digital experience.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000",
  supportEmail: "support@designlike.app",
} as const;

export const primaryNav = [
  { href: "/explore", label: "Explore" },
  { href: "/templates", label: "Resources" },
  { href: "/components", label: "Components" },
  { href: "/prompts", label: "Prompts" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/tools", label: "Tools" },
  { href: "/pricing", label: "Pricing" },
] as const;

export const footerNav = [
  {
    title: "Library",
    links: [
      { href: "/explore", label: "Explore everything" },
      { href: "/templates", label: "Website templates" },
      { href: "/sections", label: "Website sections" },
      { href: "/ui-components", label: "UI components" },
      { href: "/components", label: "Animated components" },
      { href: "/free", label: "Free resources" },
      { href: "/premium", label: "Premium resources" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/backgrounds", label: "Backgrounds" },
      { href: "/animations", label: "Animations" },
      { href: "/fonts", label: "Fonts" },
      { href: "/icons", label: "Icons" },
      { href: "/3d", label: "3D resources" },
      { href: "/prompts", label: "AI prompts" },
    ],
  },
  {
    title: "Make",
    links: [
      { href: "/tools", label: "Design tools" },
      { href: "/prompts/builder", label: "Prompt builder" },
      { href: "/inspiration", label: "Inspiration" },
      { href: "/collections", label: "Collections" },
      { href: "/creators/apply", label: "Become a creator" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/blog", label: "Journal" },
      { href: "/pricing", label: "Pricing" },
      { href: "/contact", label: "Contact" },
      { href: "/help", label: "Help centre" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/legal/terms", label: "Terms of service" },
      { href: "/legal/privacy", label: "Privacy policy" },
      { href: "/legal/license", label: "License policy" },
      { href: "/legal/refunds", label: "Refund policy" },
      { href: "/legal/creator-guidelines", label: "Creator guidelines" },
      { href: "/legal/copyright", label: "Copyright & takedown" },
    ],
  },
] as const;

/** Commission split proposal. Configurable via site_settings in the database; this is the fallback. */
export const defaultCommission = { creatorShareBps: 8000, platformShareBps: 2000 } as const;
