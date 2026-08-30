import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { LandingHero } from "@/components/landing/LandingHero";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { AiTypingDemo } from "@/components/landing/AiTypingDemo";
import { PricingPreview } from "@/components/landing/PricingPreview";
import { SocialProof } from "@/components/landing/SocialProof";
import { Referral } from "@/components/landing/Referral";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";

export const metadata: Metadata = {
  title: "وصلة — كل روابطك وأدواتك الرقمية في مكان واحد",
};

export default function LandingPage() {
  return (
    <PageShell>
      <LandingHero />
      <FeaturesGrid />
      <AiTypingDemo />
      <PricingPreview />
      <SocialProof />
      <Referral />
      <FaqSection />
      <FinalCta />
    </PageShell>
  );
}
