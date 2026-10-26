import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, ShieldCheck } from "lucide-react";
import type { ServiceDetail } from "@/content/serviceDetails";

type ServicePageProps = {
  service: ServiceDetail;
};

export default function ServiceDetailPage({ service }: ServicePageProps) {
  return (
    <main className="bg-white">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" aria-label="PANTER ana sayfa">
            <Image src="/panter-logo.png" alt="PANTER Security" width={144} height={54} priority />
          </Link>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 bg-red-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
          >
            Teklif Al <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <section className="relative isolate min-h-[430px] overflow-hidden bg-zinc-950 text-white sm:min-h-[500px]">
        <Image
          src={service.image}
          alt={service.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />
        <div className="relative mx-auto flex min-h-[430px] max-w-6xl flex-col justify-center px-4 py-16 sm:min-h-[500px]">
          <Link
            href="/#services"
            className="mb-8 inline-flex w-fit items-center gap-1 text-sm font-semibold text-white/85 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Tüm hizmetler
          </Link>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-400">PANTER SECURITY · HİZMETLER</p>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            {service.heading}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-200">{service.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 bg-red-700 px-5 py-3 font-bold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
            >
              Teklif Al <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {service.assessmentHref && (
              <Link
                href={service.assessmentHref}
                className="inline-flex items-center gap-2 border border-white/70 px-5 py-3 font-bold text-white transition hover:bg-white hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Ücretsiz Risk Ön Değerlendirmesine Başla
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <nav aria-label="Sayfa konumu" className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4 text-sm text-zinc-600">
          <Link href="/" className="hover:text-red-700">Ana sayfa</Link>
          <span aria-hidden="true">/</span>
          <Link href="/#services" className="hover:text-red-700">Hizmetler</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-zinc-950">{service.title}</span>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <section className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">Hizmete genel bakış</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-zinc-950">Bu hizmet nedir?</h2>
            <p className="mt-5 text-base leading-8 text-zinc-700">{service.description}</p>
          </div>
          <div className="space-y-5">
            {service.whatIs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-8 text-zinc-700">{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="mt-16 border-t border-zinc-200 pt-14 sm:mt-20 sm:pt-16">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">Hizmet kapsamı</p>
            <h2 className="mt-3 text-3xl font-extrabold text-zinc-950">PANTER bu alanda neler sunar?</h2>
            <p className="mt-4 text-base leading-7 text-zinc-600">
              Hizmet kapsamı, kuruluşun ihtiyaçları ve tarafların üzerinde anlaştığı görev sınırları doğrultusunda şekillendirilir.
            </p>
          </div>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {service.offerings.map((item) => (
              <li key={item} className="flex gap-3 border border-zinc-200 bg-white p-5 shadow-sm">
                <Check className="mt-1 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                <span className="leading-7 text-zinc-700">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 grid gap-12 border-t border-zinc-200 pt-14 lg:grid-cols-2 sm:mt-20 sm:pt-16">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">Nerelerde değerlendirilir?</p>
            <h2 className="mt-3 text-3xl font-extrabold text-zinc-950">Kullanım alanları</h2>
            <ul className="mt-7 space-y-4">
              {service.useCases.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-7 text-zinc-700">
                  <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-zinc-950 p-7 text-white sm:p-9">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-400">Planlı ve ihtiyaca uygun</p>
            <h2 className="mt-3 text-3xl font-extrabold">Güvenlik hizmeti nasıl planlanır?</h2>
            <ol className="mt-7 space-y-5">
              {service.planning.map((item, index) => (
                <li key={item} className="flex gap-4 text-sm leading-7 text-zinc-300 sm:text-base">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-700 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-16 bg-zinc-50 p-7 sm:mt-20 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">Kuruluşunuza katkısı</p>
          <h2 className="mt-3 text-3xl font-extrabold text-zinc-950">Öne çıkan faydalar</h2>
          <ul className="mt-7 grid gap-4 sm:grid-cols-2">
            {service.benefits.map((item) => (
              <li key={item} className="flex items-start gap-3 text-base leading-7 text-zinc-700">
                <Check className="mt-1 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 sm:mt-20">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-700">Merak edilenler</p>
            <h2 className="mt-3 text-3xl font-extrabold text-zinc-950">Sık sorulan sorular</h2>
          </div>
          <div className="mt-7 divide-y divide-zinc-200 border-y border-zinc-200">
            {service.faqs.map((faq) => (
              <article key={faq.question} className="py-6">
                <h3 className="text-lg font-bold text-zinc-950">{faq.question}</h3>
                <p className="mt-2 max-w-4xl leading-7 text-zinc-700">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 flex flex-col gap-6 bg-red-700 p-7 text-white sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-100">İhtiyacınızı birlikte değerlendirelim</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Kuruluşunuza uygun hizmet hakkında görüşün.</h2>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 bg-white px-5 py-3 font-bold text-red-800 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-700"
            >
              Teklif Al <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {service.assessmentHref && (
              <Link
                href={service.assessmentHref}
                className="inline-flex items-center gap-2 border border-white/80 px-5 py-3 font-bold text-white transition hover:bg-white hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Risk ön değerlendirmesi
              </Link>
            )}
          </div>
        </section>

        <div className="mt-8">
          <Link href="/#services" className="inline-flex items-center gap-2 font-bold text-zinc-700 hover:text-red-700">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Diğer hizmetlere dön
          </Link>
        </div>
      </div>
    </main>
  );
}
