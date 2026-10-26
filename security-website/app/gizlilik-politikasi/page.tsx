import { LegalDocumentPage, legalMetadata } from "@/components/LegalDocumentPage";

export const metadata = legalMetadata("gizlilik-politikasi");

export default function PrivacyPolicyPage() {
  return <LegalDocumentPage slug="gizlilik-politikasi" />;
}
