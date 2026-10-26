import { LegalDocumentPage, legalMetadata } from "@/components/LegalDocumentPage";

export const metadata = legalMetadata("is-basvurusu-aydinlatma-metni");

export default function RecruitmentNoticePage() {
  return <LegalDocumentPage slug="is-basvurusu-aydinlatma-metni" />;
}
