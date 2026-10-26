import type { Metadata } from "next";
import RiskAnalysis from "@/components/RiskAnalysis";

export const metadata: Metadata = {
  title: "Güvenlik Risk Ön Değerlendirmesi",
  description:
    "Kuruluşunuzun güvenlik önceliklerini keşfetmek için PANTER'in bilgilendirme amaçlı risk ön değerlendirmesini başlatın.",
};

export default function RiskAnalysisPage() {
  return <RiskAnalysis />;
}
