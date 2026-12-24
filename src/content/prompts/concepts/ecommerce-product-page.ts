import type { PromptEntry } from "@/types/catalog";

export const ecommerceProductPage: PromptEntry = {
  slug: "ecommerce-product-page",
  title: "E-commerce product page that converts",
  summary: "Build a product detail page that answers buyer questions in the order they ask them: gallery, variants, price, delivery, proof and returns.",
  category: "prompts",
  style: ["Editorial", "Clean", "Conversion-focused"],
  industry: ["E-commerce", "Retail"],
  targetTools: ["Claude Code", "Cursor", "Codex", "v0"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "intermediate",
  tier: "premium",
  price: { amountMinor: 600, currency: "USD" },
  instructions:
    "Paste into Claude Code, Cursor or Codex inside a Next.js project. Swap the example product under Project context for yours; keep the section order unless your own research says otherwise. Product data is mocked in a typed file so you can connect Shopify, a headless CMS or your own API later.",
  expectedOutput:
    "A responsive product detail page with an accessible gallery, variant selection with real stock states, a sticky buy box, delivery and returns clarity, a reviews summary with honest placeholder data, structured data for search, and a cart drawer.",
  sections: [
    {
      heading: "Role",
      body: `You are a conversion-minded product designer and frontend engineer. You know that most product pages lose buyers to unanswered questions and slow images, not to the wrong button colour. You design for clarity and speed first.`,
    },
    {
      heading: "Objective",
      body: `Build a product detail page (PDP) that helps a shopper decide with confidence. Answer the buyer's questions in this order: What is it and does it look good? Does it come in my size and colour? What does it cost, all in? When will it arrive? Can I return it? Do other people like it? Then make adding to cart effortless on every device.`,
    },
    {
      heading: "Project context",
      body: `Example product (replace with yours): "Harlow waxed cotton jacket", price 185.00 USD, colours Olive, Navy, Tobacco, sizes XS to XXL, one size (XL in Tobacco) out of stock, one size (S in Navy) low stock (2 left). Materials: 8 oz waxed cotton, corduroy collar, brass snaps. Delivery: free over 100 USD, 2 to 4 working days. Returns: free within 30 days.

All product data, reviews and stock numbers are placeholders defined in a typed mock file. Label the reviews block "Example reviews" until real reviews are connected; never present invented reviews as genuine.`,
    },
    {
      heading: "Visual direction",
      body: `Editorial and quiet, so the product is the loudest thing on the page. Background #FAF9F7, text #1A1A1A, secondary #646058, borders #E4E1DB, primary action #1A1A1A with white text, sale and urgency #A3361F used sparingly, success #2F6B3F. Square-ish corners (4px). Generous whitespace around the gallery; tight, structured buy box.`,
    },
    {
      heading: "Layout & page structure",
      body: `Desktop (1280px and up): 12-column grid, gallery spans columns 1 to 7, buy box columns 8 to 12 and sticks at top 24px while the gallery scrolls.

Order of content:
1. Breadcrumb (Home, Outerwear, Jackets).
2. Gallery: 6 images and one short looping video placeholder, vertical thumbnails on desktop, swipeable on mobile.
3. Buy box: product name (h1), price (with compare-at price if on sale), rating summary link (stars plus "4.6 from 128 example reviews"), colour swatches with the selected name in text, size selector with "Size guide" link, stock message, quantity stepper, Add to bag, a secondary "Save" button, delivery estimate ("Order in the next 3 h for delivery Thu 14 Jan", computed from mock rules), and three reassurance lines with icons: free delivery over 100 USD, free 30-day returns, secure checkout.
4. Details accordions: Description, Materials and care, Fit, Delivery and returns.
5. "Complete the look": four related products.
6. Reviews: summary histogram, fit feedback slider ("Runs small / True to size / Runs large"), filters, and a paginated list.
7. Recently viewed.`,
    },
    {
      heading: "Components",
      body: `- Gallery with thumbnails, keyboard arrows, a zoom view in a dialog, and correct image sizes per breakpoint.
- Swatch group: radio inputs with visual swatches, selected name shown as text, out-of-stock options crossed out and still selectable to reveal a "Notify me" form.
- Size selector: radio buttons in a grid; low stock shows "Only 2 left" in text; unavailable sizes are disabled with "Sold out" announced.
- Quantity stepper with min 1, max stock.
- Add to bag button with states: default, loading ("Adding…"), added (check icon plus "Added"), error.
- Cart drawer: opens after adding, shows the item, subtotal, free delivery progress ("You're 15.00 USD away from free delivery"), "View bag" and "Checkout".
- Size guide dialog with a measurements table in cm and inches toggle.
- Accordion using details and summary.
- Mobile sticky add-to-bag bar.`,
    },
    {
      heading: "Typography system",
      body: `Serif display for the product name (for example Newsreader or Source Serif) at 32px/38px desktop, 26px/32px mobile; sans (Inter or system-ui) for everything else: price 20px/28px weight 600, body 16px/26px, labels 14px/20px weight 500, captions 13px/18px. Prices use tabular numerals and Intl.NumberFormat.`,
    },
    {
      heading: "Interaction",
      body: `- Selecting a colour swaps the gallery to that colour's images and updates the URL (?colour=navy&size=m) so links are shareable.
- If no size is selected, Add to bag stays enabled; pressing it focuses the size group and shows "Choose a size" inline instead of disabling the button silently.
- Adding to bag opens the cart drawer and moves focus into it; closing returns focus to the button.
- Reviews filter by rating and by "mentions fit" without a page reload.
- Back-in-stock form validates email and confirms with an inline message (mocked, nothing is sent).`,
    },
    {
      heading: "Animation sequence",
      body: `- Gallery image change: 180ms cross-fade.
- Add to bag: button content swaps to a spinner within 100ms, to "Added" on success, back to default after 2000ms.
- Cart drawer slides in from the right over 280ms cubic-bezier(0.2, 0.8, 0.2, 1) with a 200ms backdrop fade.
- Free-delivery progress bar animates its width over 400ms.
- Under prefers-reduced-motion: no slide, drawer fades in over 120ms; no progress animation.`,
    },
    {
      heading: "Responsive behaviour",
      body: `- 1280px and up: two-column layout, sticky buy box.
- 768px to 1279px: gallery 7 columns, buy box 5, thumbnails move under the main image.
- Below 768px: single column, swipeable gallery with dot indicators and an "Image 2 of 7" text label, buy box follows, and a sticky bottom bar with price and Add to bag appears once the main button scrolls out of view.`,
    },
    {
      heading: "Accessibility",
      body: `- Gallery images have descriptive alt text ("Harlow jacket in olive, back view"); thumbnails are buttons labelled "Show image 3".
- Swatches and sizes are radio groups with legends.
- The cart drawer is a dialog with a title, focus trap and Escape to close.
- Stock and sale states are announced in text, not just colour.
- Star ratings have a text equivalent.`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, server-render the product data; only the gallery, selectors and cart are client components.
- next/image with explicit sizes, priority on the first image only, blur placeholders.
- Product JSON-LD (Product, Offer, AggregateRating only when real reviews exist; omit it for example reviews).
- Cart state in a small context with localStorage persistence. No payment integration.
- Largest Contentful Paint under 2.5s on a mid-range mobile profile.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. The product route and its components.
2. A typed mock product, stock and reviews file.
3. Cart context and drawer.
4. A short note listing the decisions that most affect conversion and how to A/B test them.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- Price, delivery estimate, returns policy and stock are visible without scrolling on desktop and within one scroll on mobile.
- Every variant combination resolves to a clear state: available, low stock, sold out.
- Keyboard users can choose a variant, add to bag and reach checkout.
- Reviews are clearly labelled as examples while mocked.
- No layout shift when images load; Lighthouse performance and accessibility of 90 or higher.`,
    },
  ],
  poster: "ecommerce-product-page",
  version: 1,
  updatedAt: "2026-12-10T09:00:00.000Z",
};
