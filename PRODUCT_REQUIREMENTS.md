# Product requirements

## Vision

DesignLike is a library where designers, developers, founders and people using AI coding tools discover, preview live, customise, copy, download and buy original design resources. Its promise: **Design beyond the expected.**

## Audiences

| Who | Job to be done |
|---|---|
| Product designer or front-end developer | Find a distinctive component or background, tune it, paste working code |
| Founder or freelancer using AI tools | Get a structured prompt that produces a good site the first time |
| Agency | Buy premium pieces with a clear licence for client work |
| Creator | Sell original resources in a moderated, reputable marketplace |
| Admin | Run catalogue, money and moderation without touching the database by hand |

## Products

- **A. Marketplace**: resources with detail pages (live preview, prompt, code, install, licence, reviews, related), saving, collections and purchase.
- **B. Prompt library**: structured prompts with copy, copy section, .txt download, saving and sharing, plus a rule-based **prompt builder** that needs no AI API.
- **C. Live component library**: original components with real playground controls whose values flow into the generated React, CSS and HTML.
- **D. Inspiration**: studio studies, plus labelled external references that link out.
- **E. Tools**: 15 in-browser tools with reset, presets, copy and export.
- **F. Creator marketplace**: application, moderated submissions, earnings, manual payouts.

## Functional requirements (acceptance)

1. Visitors browse, search, filter and copy free content **without an account**.
2. Search matches title, description, category, tags, technology, industry, style and creator. Filters live in the URL and change the results.
3. Saving, collections, purchases, premium downloads and the dashboard require sign-in.
4. Premium code, full premium prompts and premium files are released only after a server-verified entitlement.
5. Payments: PayPal sandbox first. Access is granted only after a server capture that matches amount, currency and reference, or a verified webhook. Duplicate events never duplicate purchases.
6. Creators can't publish without review or edit another creator's work. Roles can't be self-assigned.
7. Admins manage resources, prices, featuring, publication, users, creators, applications, orders, refunds, payouts, coupons, reports, support, content and settings, with audit logs.
8. Every visible control works. Unconfigured integrations show exactly what's missing.

## Non-functional

- WCAG 2.2 AA in practice: keyboard access, focus, contrast, reduced motion, labelled forms, announced errors.
- Responsive from 320px to 1920px+ with no horizontal overflow.
- Performance: static shells, lazy previews, no WebGL by default, minimal client JS on content pages.
- SEO: metadata, canonical URLs, OpenGraph, sitemap, robots, JSON-LD (Product, BlogPosting, FAQPage, WebSite). Private areas are noindexed.

## Out of scope for launch

- Subscriptions and memberships (need entitlement, renewal and refund logic first).
- INR domestic checkout (needs an India-compatible provider).
- Automated creator payouts.
- AI-generated prompt customisation (the builder is deterministic. Any future AI version must be optional and off by default).
- Figma files: none are listed until real files exist.
