import { LegalDocumentPage, legalMetadata } from "@/components/LegalDocumentPage";

export const metadata = legalMetadata("kvkk-aydinlatma-metni");

export default function KvkkNoticePage() {
  return <LegalDocumentPage slug="kvkk-aydinlatma-metni" />;
}
