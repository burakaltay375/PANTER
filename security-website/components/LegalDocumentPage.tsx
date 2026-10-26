import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { legalCompany, legalDocuments } from "@/content/legalInfo";
import { LegalLinks } from "@/components/LegalLinks";

export function legalMetadata(slug: string): Metadata {
  const document = legalDocuments.find((item) => item.slug === slug);
  return {
    title: document?.title ?? "Yasal Bilgiler",
    description: document?.description ?? "PANTER yasal bilgilendirme sayfası.",
    robots: { index: true, follow: true },
  };
}

export function LegalDocumentPage({ slug }: { slug: string }) {
  const document = legalDocuments.find((item) => item.slug === slug);
  if (!document) return null;

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold tracking-wide text-zinc-950">
            PANTER <span className="text-red-700">GÜVENLİK</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition hover:border-red-700 hover:text-red-700"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Ana sayfaya dön
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
        <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
          <p className="font-bold">Taslak — şirket ve hukuk danışmanı onayı bekleniyor</p>
          <p className="mt-1">{legalCompany.draftNotice}</p>
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.15em] text-red-700">Yasal Bilgiler</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{document.title}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-zinc-600">{document.description}</p>
        <p className="mt-3 text-sm text-zinc-500">
          Veri sorumlusu: {legalCompany.legalName} · Son taslak güncellemesi: {legalCompany.updatedAt}
        </p>

        <div className="mt-10 space-y-9">
          {document.sections.map((section) => (
            <section
              key={section.heading}
              id={section.heading === "Çerez tercihleri ve kontrol" ? "cookie-settings" : undefined}
              className="scroll-mt-6 border-b border-zinc-200 pb-8 last:border-b-0"
            >
              <h2 className="text-xl font-bold sm:text-2xl">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-7 text-zinc-700">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-4 space-y-3 pl-5 text-zinc-700 marker:text-red-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="list-disc leading-7">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
              {section.table && (
                <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
                  <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead className="bg-zinc-100">
                      <tr>
                        {section.table.headers.map((header) => (
                          <th key={header} scope="col" className="border-b border-zinc-200 px-4 py-3 font-bold">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr key={row[0]} className="align-top even:bg-zinc-50">
                          {row.map((cell, index) => (
                            <td key={`${row[0]}-${index}`} className="border-b border-zinc-100 px-4 py-3 leading-6 last:border-b-0">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-zinc-500">
          Bu sayfa, doğrulanmış kod davranışları ve mevcut şirket bilgileriyle hazırlanmış onay bekleyen taslaktır.
          İletişim, saklama ve aktarım hükümleri canlı sistem ve şirket kayıtlarıyla kesinleştirilmelidir.
        </p>
      </article>

      <footer className="border-t border-zinc-200 bg-white px-5 py-8 print:hidden">
        <div className="mx-auto max-w-5xl">
          <LegalLinks />
        </div>
      </footer>
    </main>
  );
}
