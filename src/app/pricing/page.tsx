import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import PricingContent from "@/components/pricing/PricingContent";

export const metadata: Metadata = {
  title: "التسعير",
  description: "خطط واضحة ومرنة بالدولار والريال اليمني والسعودي والإماراتي.",
};

export default function PricingPage() {
  return (
    <PageShell>
      <PricingContent />
    </PageShell>
  );
}
