import type { ComponentType } from "react";
import type { PosterProps } from "./types";
import InspBrokenGridExperiment from "./sections/insp-broken-grid-experiment";
import InspCalmDensityDashboard from "./sections/insp-calm-density-dashboard";
import InspEasingLadder from "./sections/insp-easing-ladder";
import InspEmptyStatesThatTeach from "./sections/insp-empty-states-that-teach";
import InspFoldedPaperIllustration from "./sections/insp-folded-paper-illustration";
import InspGridGigPoster from "./sections/insp-grid-gig-poster";
import InspIsometricShelf from "./sections/insp-isometric-shelf";
import InspKineticWordmark from "./sections/insp-kinetic-wordmark";
import InspMagneticList from "./sections/insp-magnetic-list";
import InspMoireFieldPoster from "./sections/insp-moire-field-poster";
import InspOrderedDitherGradient from "./sections/insp-ordered-dither-gradient";
import InspReceiptPaperLanding from "./sections/insp-receipt-paper-landing";
import InspTidewaterIdentity from "./sections/insp-tidewater-identity";
import InspWeightAsEmphasis from "./sections/insp-weight-as-emphasis";
import SectionApertureSplitHero from "./sections/section-aperture-split-hero";
import SectionColophonFooter from "./sections/section-colophon-footer";
import SectionContactSheetTeamGrid from "./sections/section-contact-sheet-team-grid";
import SectionDockCommandNav from "./sections/section-dock-command-nav";
import SectionIndexCardFooter from "./sections/section-index-card-footer";
import SectionLedgerPricingTable from "./sections/section-ledger-pricing-table";
import SectionMarginNoteFeatures from "./sections/section-margin-note-features";
import SectionMarginRailNav from "./sections/section-margin-rail-nav";
import SectionMastheadPressStrip from "./sections/section-masthead-press-strip";
import SectionMeterUsagePricing from "./sections/section-meter-usage-pricing";
import SectionOrbitIndexHero from "./sections/section-orbit-index-hero";
import SectionPinboardTestimonialWall from "./sections/section-pinboard-testimonial-wall";
import SectionPlainspokenPricing from "./sections/section-plainspoken-pricing";
import SectionPlateFiguresStats from "./sections/section-plate-figures-stats";
import SectionQuietLaunchHero from "./sections/section-quiet-launch-hero";
import SectionSignalCtaBand from "./sections/section-signal-cta-band";
import SectionSpecimenBentoFeatures from "./sections/section-specimen-bento-features";
import SectionSplitLedgerFaq from "./sections/section-split-ledger-faq";
import SectionStickyChapterFeatures from "./sections/section-sticky-chapter-features";
import SectionTickerHeadlineHero from "./sections/section-ticker-headline-hero";
import { externalCardPosters } from "./sections/insp-external-card";

// Section + inspiration posters. Owned by the sections workstream.
export const sectionPosters: Record<string, ComponentType<PosterProps>> = {
  "insp-broken-grid-experiment": InspBrokenGridExperiment,
  "insp-calm-density-dashboard": InspCalmDensityDashboard,
  "insp-easing-ladder": InspEasingLadder,
  "insp-empty-states-that-teach": InspEmptyStatesThatTeach,
  "insp-folded-paper-illustration": InspFoldedPaperIllustration,
  "insp-grid-gig-poster": InspGridGigPoster,
  "insp-isometric-shelf": InspIsometricShelf,
  "insp-kinetic-wordmark": InspKineticWordmark,
  "insp-magnetic-list": InspMagneticList,
  "insp-moire-field-poster": InspMoireFieldPoster,
  "insp-ordered-dither-gradient": InspOrderedDitherGradient,
  "insp-receipt-paper-landing": InspReceiptPaperLanding,
  "insp-tidewater-identity": InspTidewaterIdentity,
  "insp-weight-as-emphasis": InspWeightAsEmphasis,
  "section-aperture-split-hero": SectionApertureSplitHero,
  "section-colophon-footer": SectionColophonFooter,
  "section-contact-sheet-team-grid": SectionContactSheetTeamGrid,
  "section-dock-command-nav": SectionDockCommandNav,
  "section-index-card-footer": SectionIndexCardFooter,
  "section-ledger-pricing-table": SectionLedgerPricingTable,
  "section-margin-note-features": SectionMarginNoteFeatures,
  "section-margin-rail-nav": SectionMarginRailNav,
  "section-masthead-press-strip": SectionMastheadPressStrip,
  "section-meter-usage-pricing": SectionMeterUsagePricing,
  "section-orbit-index-hero": SectionOrbitIndexHero,
  "section-pinboard-testimonial-wall": SectionPinboardTestimonialWall,
  "section-plainspoken-pricing": SectionPlainspokenPricing,
  "section-plate-figures-stats": SectionPlateFiguresStats,
  "section-quiet-launch-hero": SectionQuietLaunchHero,
  "section-signal-cta-band": SectionSignalCtaBand,
  "section-specimen-bento-features": SectionSpecimenBentoFeatures,
  "section-split-ledger-faq": SectionSplitLedgerFaq,
  "section-sticky-chapter-features": SectionStickyChapterFeatures,
  "section-ticker-headline-hero": SectionTickerHeadlineHero,
  ...externalCardPosters,
};
