import { LegalDocumentPage, legalMetadata } from "@/components/LegalDocumentPage";

export const metadata = legalMetadata("kullanim-kosullari");

export default function TermsPage() {
  return <LegalDocumentPage slug="kullanim-kosullari" />;
}
