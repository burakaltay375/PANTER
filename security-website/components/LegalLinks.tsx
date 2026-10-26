"use client";

import Link from "next/link";
import { legalDocuments } from "@/content/legalInfo";

export function LegalLinks({ inverse = false }: { inverse?: boolean }) {
  const linkTone = inverse ? "text-zinc-300 hover:text-white" : "text-zinc-600 hover:text-red-700";
  return (
    <nav aria-label="Yasal bilgiler" className="flex flex-col gap-4">
      <p className={`text-xs font-bold uppercase tracking-[0.16em] ${inverse ? "text-zinc-400" : "text-zinc-500"}`}>
        Yasal Bilgiler
      </p>
      <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
        {legalDocuments.map((document) => (
          <Link
            key={document.slug}
            href={`/${document.slug}`}
            className={`${linkTone} underline-offset-4 hover:underline`}
          >
            {document.title}
          </Link>
        ))}
        <Link
          href="/cerez-politikasi#cookie-settings"
          className={`font-semibold ${inverse ? "text-white hover:text-red-300" : "text-zinc-900 hover:text-red-700"} underline-offset-4 hover:underline`}
        >
          Çerez Tercihlerim
        </Link>
      </div>
    </nav>
  );
}
