import type { ComponentType } from "react";
import type { PosterProps } from "./types";
import KilnAndKernStudioPoster from "./concepts/kiln-and-kern-studio";
import PlinthArchitecturePoster from "./concepts/plinth-architecture";
import LedgerlightFintechPoster from "./concepts/ledgerlight-fintech";
import TidewaterClimatePoster from "./concepts/tidewater-climate";
import LowHumRecordsPoster from "./concepts/low-hum-records";
import OsteriaFumoPoster from "./concepts/osteria-fumo";
import SelvedgeAtelierPoster from "./concepts/selvedge-atelier";
import HalcyonResearchLabPoster from "./concepts/halcyon-research-lab";
import SmallMachinesMuseumPoster from "./concepts/small-machines-museum";
import FoxedPressPoster from "./concepts/foxed-press";
import PatchbayDevtoolPoster from "./concepts/patchbay-devtool";
import StillwaterWellnessPoster from "./concepts/stillwater-wellness";
import MothLanternGamePoster from "./concepts/moth-lantern-game";
import CommonAcreNonprofitPoster from "./concepts/common-acre-nonprofit";
import NorthlightResidencesPoster from "./concepts/northlight-residences";
import AccessibilityRetrofitPoster from "./concepts/accessibility-retrofit";
import DesignSystemFoundationsPoster from "./concepts/design-system-foundations";
import SaasAnalyticsDashboardPoster from "./concepts/saas-analytics-dashboard";
import MobileBankingOnboardingPoster from "./concepts/mobile-banking-onboarding";
import EcommerceProductPagePoster from "./concepts/ecommerce-product-page";
import MotionDesignerPortfolioPoster from "./concepts/motion-designer-portfolio";
import LandingPageRedesignPoster from "./concepts/landing-page-redesign";
import FigmaFrameHandoffPoster from "./concepts/figma-frame-handoff";

/** Website / landing-page concept posters and standalone prompt posters. Keys match slugs. */
export const conceptPosters: Record<string, ComponentType<PosterProps>> = {
  "kiln-and-kern-studio": KilnAndKernStudioPoster,
  "plinth-architecture": PlinthArchitecturePoster,
  "ledgerlight-fintech": LedgerlightFintechPoster,
  "tidewater-climate": TidewaterClimatePoster,
  "low-hum-records": LowHumRecordsPoster,
  "osteria-fumo": OsteriaFumoPoster,
  "selvedge-atelier": SelvedgeAtelierPoster,
  "halcyon-research-lab": HalcyonResearchLabPoster,
  "small-machines-museum": SmallMachinesMuseumPoster,
  "foxed-press": FoxedPressPoster,
  "patchbay-devtool": PatchbayDevtoolPoster,
  "stillwater-wellness": StillwaterWellnessPoster,
  "moth-lantern-game": MothLanternGamePoster,
  "common-acre-nonprofit": CommonAcreNonprofitPoster,
  "northlight-residences": NorthlightResidencesPoster,
  "accessibility-retrofit": AccessibilityRetrofitPoster,
  "design-system-foundations": DesignSystemFoundationsPoster,
  "saas-analytics-dashboard": SaasAnalyticsDashboardPoster,
  "mobile-banking-onboarding": MobileBankingOnboardingPoster,
  "ecommerce-product-page": EcommerceProductPagePoster,
  "motion-designer-portfolio": MotionDesignerPortfolioPoster,
  "landing-page-redesign": LandingPageRedesignPoster,
  "figma-frame-handoff": FigmaFrameHandoffPoster,
};
