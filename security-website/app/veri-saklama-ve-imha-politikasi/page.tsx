import { LegalDocumentPage, legalMetadata } from "@/components/LegalDocumentPage";

export const metadata = legalMetadata("veri-saklama-ve-imha-politikasi");

export default function RetentionPolicyPage() {
  return <LegalDocumentPage slug="veri-saklama-ve-imha-politikasi" />;
}
