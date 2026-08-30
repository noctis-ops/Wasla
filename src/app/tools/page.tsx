import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import ToolsContent from "@/components/tools/ToolsContent";

export const metadata: Metadata = {
  title: "115+ أداة مجانية",
  description: "أكثر من مئة أداة رقمية مجانية — عدادات، محوّلات، مولّدات وأدوات مطورين تعمل في متصفحك مباشرة.",
};

export default function ToolsPage() {
  return (
    <PageShell>
      <ToolsContent />
    </PageShell>
  );
}
