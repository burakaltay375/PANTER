"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { company } from "@/content/site";
import { LegalLinks } from "@/components/LegalLinks";

type AnswerValue = string | string[];
type Answers = Record<string, AnswerValue>;
type Priority = "Yüksek" | "Orta" | "Düşük";
type Finding = {
  title: string;
  detail: string;
  priority: Priority;
};

type Option = {
  value: string;
  label: string;
};

type Question = {
  key: string;
  label: string;
  type: "single" | "multiple";
  options: Option[];
};

const questionStages: { title: string; description: string; questions: Question[] }[] = [
  {
    title: "Kuruluşunuzu Tanıyalım",
    description: "Genel tesis profilinizi seçin. Bu ön değerlendirmede hassas konum veya plan bilgisi istenmez.",
    questions: [
      {
        key: "sector",
        label: "Kuruluşunuz hangi alanda faaliyet gösteriyor?",
        type: "single",
        options: [
          { value: "residential", label: "Konut / Site" },
          { value: "factory", label: "Fabrika / Üretim" },
          { value: "office", label: "Ofis / İş Merkezi" },
          { value: "retail", label: "AVM / Mağaza" },
          { value: "logistics", label: "Lojistik / Depolama" },
          { value: "education-health", label: "Eğitim / Sağlık" },
          { value: "other", label: "Diğer" },
        ],
      },
      {
        key: "area",
        label: "Tesisinizin yaklaşık büyüklüğü nedir?",
        type: "single",
        options: [
          { value: "under-500", label: "500 m² altı" },
          { value: "500-2000", label: "500–2.000 m²" },
          { value: "2000-10000", label: "2.000–10.000 m²" },
          { value: "over-10000", label: "10.000 m² üzeri" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
      {
        key: "hours",
        label: "Tesisiniz hangi saatlerde faaliyet gösteriyor?",
        type: "single",
        options: [
          { value: "day", label: "Gündüz" },
          { value: "night", label: "Gece" },
          { value: "24-hours", label: "24 saat" },
          { value: "variable", label: "Değişken" },
        ],
      },
      {
        key: "visitors",
        label: "Ziyaretçi yoğunluğunuz nasıl?",
        type: "single",
        options: [
          { value: "low", label: "Düşük" },
          { value: "medium", label: "Orta" },
          { value: "high", label: "Yüksek" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
    ],
  },
  {
    title: "Korunması Gereken Alanlar",
    description: "Önceliklerinizi ve sizi düşündüren genel durumları seçin.",
    questions: [
      {
        key: "protected",
        label: "Kuruluşunuz için öncelikli korunması gereken unsurlar nelerdir?",
        type: "multiple",
        options: [
          { value: "people", label: "Çalışanlar ve ziyaretçiler" },
          { value: "buildings", label: "Bina ve tesisler" },
          { value: "equipment", label: "Ekipmanlar ve ürünler" },
          { value: "continuity", label: "İş sürekliliği" },
        ],
      },
      {
        key: "concerns",
        label: "Güvenlik açısından sizi en çok endişelendiren durumlar nelerdir?",
        type: "multiple",
        options: [
          { value: "unauthorized-entry", label: "Yetkisiz giriş" },
          { value: "theft", label: "Hırsızlık" },
          { value: "damage", label: "Mala zarar verme" },
          { value: "interruption", label: "İşletme faaliyetlerinin kesintiye uğraması" },
          { value: "emergency", label: "Acil durumlara müdahale" },
          { value: "uncertain", label: "Emin değilim" },
        ],
      },
    ],
  },
  {
    title: "Mevcut Güvenlik Önlemleri",
    description: "Tesisinize ilişkin ayrıntılı güvenlik bilgileri yerine genel durum seçeneklerinden birini işaretleyin.",
    questions: [
      {
        key: "personnel",
        label: "Profesyonel güvenlik personeli bulunuyor mu?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "partial", label: "Kısmen" },
          { value: "no", label: "Hayır" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
      {
        key: "cameras",
        label: "Kamera ve izleme sistemi kullanılıyor mu?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "partial", label: "Kısmen" },
          { value: "no", label: "Hayır" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
      {
        key: "access",
        label: "Ziyaretçi ve araç girişleri için bir kontrol prosedürü var mı?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "partial", label: "Kısmen" },
          { value: "no", label: "Hayır" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
      {
        key: "emergency-plan",
        label: "Acil durumlarda uygulanacak genel bir güvenlik planı bulunuyor mu?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "partial", label: "Kısmen" },
          { value: "no", label: "Hayır" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
      {
        key: "regular-review",
        label: "Güvenlik önlemleri düzenli olarak değerlendiriliyor mu?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "partial", label: "Kısmen" },
          { value: "no", label: "Hayır" },
          { value: "unknown", label: "Bilmiyorum" },
        ],
      },
    ],
  },
  {
    title: "Güvenlik Öncelikleri",
    description: "Beklentinizi ve profesyonel destek tercihlerinizi belirtin.",
    questions: [
      {
        key: "expectation",
        label: "Güvenlik hizmetinden en önemli beklentiniz nedir?",
        type: "single",
        options: [
          { value: "deterrence", label: "Caydırıcılık" },
          { value: "entry-control", label: "Giriş ve çıkış kontrolü" },
          { value: "people-safety", label: "Personel ve ziyaretçi güvenliği" },
          { value: "technology", label: "Teknoloji destekli izleme" },
          { value: "planning", label: "Genel güvenlik planlaması" },
        ],
      },
      {
        key: "current-view",
        label: "Mevcut güvenlik düzeniniz hakkında ne düşünüyorsunuz?",
        type: "single",
        options: [
          { value: "sufficient", label: "Yeterli" },
          { value: "improvable", label: "Geliştirilebilir" },
          { value: "insufficient", label: "Yetersiz" },
          { value: "uncertain", label: "Emin değilim" },
        ],
      },
      {
        key: "wants-assessment",
        label: "Profesyonel güvenlik değerlendirmesi almak ister misiniz?",
        type: "single",
        options: [
          { value: "yes", label: "Evet" },
          { value: "later", label: "Daha sonra" },
          { value: "result-only", label: "Şimdilik yalnızca sonucu görmek istiyorum" },
        ],
      },
    ],
  },
];

const disclosure =
  "Bu değerlendirme, verilen yanıtlara dayalı bilgilendirme amaçlı bir ön analizdir. Profesyonel saha incelemesi veya kapsamlı güvenlik risk analizinin yerine geçmez.";

const answerLabels: Record<string, Record<string, string>> = Object.fromEntries(
  questionStages.flatMap((stage) =>
    stage.questions.map((question) => [
      question.key,
      Object.fromEntries(question.options.map((option) => [option.value, option.label])),
    ]),
  ),
);

function formatAnswer(key: string, answer: AnswerValue | undefined) {
  if (Array.isArray(answer)) {
    return answer.length ? answer.map((value) => answerLabels[key]?.[value] ?? value).join(", ") : "Seçilmedi";
  }
  if (!answer) return "Belirtilmedi";
  return answerLabels[key]?.[answer] ?? answer;
}

function getFindings(answers: Answers): Finding[] {
  const findings: Finding[] = [];
  const controls = [
    {
      key: "personnel",
      title: "Güvenlik personeli planlaması",
      no: "Profesyonel güvenlik personeli bulunmadığı belirtildi. Görev kapsamı, hizmet saatleri ve personel planının kuruluş ihtiyacına göre değerlendirilmesi önerilir.",
      uncertain: "Güvenlik personelinin kapsamı veya yeterliliği net değil. Mevcut görev ve hizmet planının gözden geçirilmesi yararlı olabilir.",
    },
    {
      key: "cameras",
      title: "Kamera ve izleme önlemleri",
      no: "Kamera ve izleme sistemi kullanılmadığı belirtildi. İhtiyaca uygun teknoloji destekli güvenlik önlemlerinin değerlendirilmesi önerilir.",
      uncertain: "Kamera ve izleme sistemlerinin kapsamı net değil. Mevcut sistemlerin genel yeterliliğinin değerlendirilmesi önerilir.",
    },
    {
      key: "access",
      title: "Ziyaretçi ve araç giriş prosedürleri",
      no: "Ziyaretçi ve araç girişleri için bir kontrol prosedürü bulunmadığı belirtildi. Uygun bir giriş ve çıkış prosedürünün oluşturulması önerilir.",
      uncertain: "Giriş kontrolü uygulamalarının durumu net değil. Ziyaretçi ve araç kabul süreçlerinin değerlendirilmesi yararlı olabilir.",
    },
    {
      key: "emergency-plan",
      title: "Acil durum hazırlığı",
      no: "Genel bir güvenlik planı bulunmadığı belirtildi. Acil durum görevleri, iletişim ve yönlendirme süreçlerinin kuruluş genelinde ele alınması önerilir.",
      uncertain: "Acil durum planının kapsamı net değil. Planın erişilebilirliği ve güncelliğinin gözden geçirilmesi yararlı olabilir.",
    },
    {
      key: "regular-review",
      title: "Düzenli güvenlik değerlendirmesi",
      no: "Güvenlik önlemlerinin düzenli değerlendirilmediği belirtildi. Sorumlular, gözden geçirme aralığı ve iyileştirme takibinin planlanması önerilir.",
      uncertain: "Güvenlik değerlendirmelerinin düzeni net değil. Gözden geçirme takviminin belirlenmesi yararlı olabilir.",
    },
  ];

  for (const control of controls) {
    const value = answers[control.key];
    if (value === "no") {
      findings.push({ title: control.title, detail: control.no, priority: "Yüksek" });
    } else if (value === "partial") {
      findings.push({
        title: control.title,
        detail: `${control.title} için mevcut uygulamanın kapsamının ve iyileştirme ihtiyacının gözden geçirilmesi önerilir.`,
        priority: "Orta",
      });
    } else if (value === "unknown") {
      findings.push({ title: control.title, detail: control.uncertain, priority: "Orta" });
    }
  }

  if (answers.hours === "24-hours") {
    findings.push({
      title: "Kesintisiz hizmet sürekliliği",
      detail: "Tesisin 24 saat çalıştığı belirtildi. Vardiya devri, gece-gündüz koordinasyonu ve güvenlik hizmetinin sürekliliğinin değerlendirilmesi önerilir.",
      priority: "Orta",
    });
  }

  const concerns = Array.isArray(answers.concerns) ? answers.concerns : [];
  const concernFindings: Record<string, Finding> = {
    "unauthorized-entry": {
      title: "Giriş kontrolü ve yetkilendirme",
      detail: "Yetkisiz giriş endişesi belirtildi. Ziyaretçi kabulü, yetkilendirme ve genel giriş kontrol prosedürlerinin birlikte gözden geçirilmesi önerilir.",
      priority: answers.access === "no" ? "Yüksek" : "Orta",
    },
    theft: {
      title: "Varlıkların ve ürünlerin korunması",
      detail: "Hırsızlık endişesi belirtildi. Varlık koruma, kayıt ve olay bildirim süreçlerinin genel olarak değerlendirilmesi yararlı olabilir.",
      priority: "Orta",
    },
    damage: {
      title: "Tesis ve çevre koruma",
      detail: "Mala zarar verme endişesi belirtildi. Genel tesis koruma önlemlerinin ve olay müdahale yaklaşımının gözden geçirilmesi önerilir.",
      priority: "Orta",
    },
    interruption: {
      title: "İş sürekliliği ve olay koordinasyonu",
      detail: "Faaliyet kesintisi endişesi belirtildi. Güvenlik olayları için bildirim, görev devri ve iş sürekliliği koordinasyonunun değerlendirilmesi önerilir.",
      priority: "Orta",
    },
    emergency: {
      title: "Acil durum müdahale hazırlığı",
      detail: "Acil durumlara müdahale endişesi belirtildi. Sorumluluklar, iletişim ve genel müdahale adımlarının anlaşılır biçimde tanımlanması yararlı olabilir.",
      priority: answers["emergency-plan"] === "no" ? "Yüksek" : "Orta",
    },
    uncertain: {
      title: "Güvenlik ihtiyaçlarının netleştirilmesi",
      detail: "Öncelikli endişeler net değil. Uzmanlarla yapılacak bir ihtiyaç değerlendirmesi kuruluşunuza uygun öncelikleri belirlemeye yardımcı olabilir.",
      priority: "Düşük",
    },
  };

  for (const concern of concerns) {
    const finding = concernFindings[concern];
    if (finding) findings.push(finding);
  }

  if (answers["current-view"] === "improvable" || answers["current-view"] === "insufficient") {
    findings.push({
      title: "Güvenlik düzeninin gözden geçirilmesi",
      detail: "Mevcut güvenlik düzeni geliştirilebilir veya yetersiz olarak değerlendirildi. Önceliklerin yetkin kişilerce birlikte gözden geçirilmesi önerilir.",
      priority: answers["current-view"] === "insufficient" ? "Yüksek" : "Orta",
    });
  } else if (answers["current-view"] === "uncertain") {
    findings.push({
      title: "Mevcut durumun netleştirilmesi",
      detail: "Mevcut düzen hakkındaki değerlendirme net değil. Genel güvenlik uygulamalarının düzenli bir gözden geçirmeyle ele alınması yararlı olabilir.",
      priority: "Düşük",
    });
  }

  if (findings.length === 0) {
    findings.push({
      title: "Düzenli gözden geçirme",
      detail: "Yanıtlarınızda belirgin bir eksiklik işaretlenmedi. Mevcut uygulamaların düzenli aralıklarla gözden geçirilmesi ve değişen ihtiyaçlara göre güncellenmesi önerilir.",
      priority: "Düşük",
    });
  }

  return findings;
}

function getRecommendedServices(answers: Answers, findings: Finding[]) {
  const recommendations: string[] = [];
  const add = (label: string) => {
    if (!recommendations.includes(label)) recommendations.push(label);
  };

  if (answers.personnel !== "yes" || answers.expectation === "deterrence" || answers.expectation === "people-safety") {
    add("Özel güvenlik personeli ve görev planlaması");
  }
  if (answers.cameras !== "yes" || answers.expectation === "technology") {
    add("Teknoloji destekli güvenlik ve izleme çözümleri");
  }
  if (answers.access !== "yes" || answers.expectation === "entry-control") {
    add("Ziyaretçi ve araç giriş kontrolü danışmanlığı");
  }
  if (
    answers["emergency-plan"] !== "yes" ||
    answers["regular-review"] !== "yes" ||
    answers.expectation === "planning" ||
    answers.hours === "24-hours" ||
    answers["current-view"] !== "sufficient"
  ) {
    add("Güvenlik risk değerlendirmesi ve operasyon planlaması");
  }
  if (Array.isArray(answers.concerns) && answers.concerns.includes("interruption")) {
    add("İş sürekliliği ve olay koordinasyonu danışmanlığı");
  }

  if (!recommendations.length && findings.some((finding) => finding.priority === "Düşük")) {
    add("Düzenli güvenlik değerlendirmesi ve sürekli iyileştirme");
  }
  return recommendations;
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    Yüksek: "border-red-200 bg-red-50 text-red-800",
    Orta: "border-amber-200 bg-amber-50 text-amber-900",
    Düşük: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[priority]}`}>
      {priority} ön değerlendirme önceliği
    </span>
  );
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="PANTER ana sayfa" className="inline-flex items-center gap-3">
      <span className="relative h-12 w-12 overflow-hidden bg-black">
        <Image src="/panter-logo.png" alt="PANTER logosu" fill sizes="48px" className="object-cover" />
      </span>
      <span className={`text-sm font-extrabold uppercase leading-tight tracking-wide ${light ? "text-white" : "text-zinc-950"}`}>
        PANTER
        <span className={`block text-[10px] font-semibold tracking-[0.14em] ${light ? "text-zinc-400" : "text-zinc-500"}`}>
          GÜVENLİK HİZMETLERİ
        </span>
      </span>
    </Link>
  );
}

function ReportPreview() {
  return (
    <div className="relative mx-auto h-[430px] w-full max-w-[540px] sm:h-[490px]" aria-label="Örnek güvenlik raporu, risk matrisi ve çözüm önerileri">
      <div className="absolute right-2 top-14 h-[340px] w-[70%] rotate-[5deg] border border-zinc-200 bg-white p-5 shadow-xl sm:right-0 sm:top-16 sm:h-[375px] sm:p-7">
        <p className="border-l-4 border-red-600 pl-3 text-lg font-bold text-zinc-900">Önerilen Çözümler</p>
        <div className="mt-8 space-y-6">
          {["Fiziksel Güvenlik", "Teknoloji Desteği", "Operasyon Planı"].map((item) => (
            <div key={item} className="flex items-start gap-3">
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center border border-red-200 text-red-600">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-zinc-900">{item}</p>
                <p className="mt-1 text-xs leading-5 text-zinc-500">Kuruluş ihtiyacına göre değerlendirme</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 space-y-2 opacity-50" aria-hidden="true">
          <div className="h-2 w-full bg-zinc-200" />
          <div className="h-2 w-4/5 bg-zinc-200" />
        </div>
      </div>

      <div className="absolute right-[18%] top-8 z-10 h-[335px] w-[70%] -rotate-[2deg] border border-zinc-200 bg-white p-5 shadow-2xl sm:right-[20%] sm:top-7 sm:h-[380px] sm:p-7">
        <p className="border-l-4 border-red-600 pl-3 text-lg font-bold text-zinc-900">Risk Değerlendirme Çerçevesi</p>
        <p className="mt-2 text-xs text-zinc-500">Örnek görselleştirme · Puan veya tehdit tespiti değildir</p>
        <div className="mt-6 grid grid-cols-[auto_repeat(4,minmax(0,1fr))] items-center gap-1.5">
          <span />
          {["Düşük", "Orta", "Yüksek", "Yüksek"].map((label, index) => (
            <span key={`${label}-${index}`} className="text-center text-[9px] font-medium text-zinc-500 sm:text-[10px]">
              {label}
            </span>
          ))}
          {[
            ["Yüksek", "bg-amber-400", "bg-orange-500", "bg-red-600", "bg-red-700"],
            ["Orta", "bg-yellow-400", "bg-amber-400", "bg-orange-500", "bg-red-600"],
            ["Düşük", "bg-emerald-500", "bg-lime-500", "bg-yellow-400", "bg-amber-400"],
          ].map(([rowLabel, ...colors]) => (
            <div key={rowLabel} className="contents">
              <span className="pr-1 text-right text-[9px] font-medium text-zinc-600 sm:text-[10px]">{rowLabel}</span>
              {colors.map((color, index) => (
                <span key={`${rowLabel}-${index}`} className={`h-8 border border-white/30 ${color} sm:h-10`} />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-zinc-600">
          {[
            ["bg-red-600", "Yüksek"],
            ["bg-amber-500", "Orta"],
            ["bg-emerald-500", "Düşük"],
          ].map(([color, label]) => (
            <span key={label} className="inline-flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
              {label} öncelik
            </span>
          ))}
        </div>
        <p className="mt-5 border-t border-zinc-100 pt-3 text-[10px] leading-4 text-zinc-500">
          Değerlendirme yöntemi, saha çalışmasında kuruluşun koşullarına göre belirlenir.
        </p>
      </div>

      <div className="absolute left-3 top-16 z-20 w-[48%] -rotate-[5deg] border border-zinc-200 border-l-[6px] border-l-red-600 bg-white p-5 shadow-2xl sm:left-1 sm:top-14 sm:w-[48%] sm:p-7">
        <div className="relative mb-5 h-12 w-16 overflow-hidden bg-black sm:h-14 sm:w-[74px]">
          <Image src="/panter-logo.png" alt="PANTER logosu" fill sizes="74px" className="object-cover" />
        </div>
        <p className="text-xs font-bold uppercase tracking-wide text-zinc-900 sm:text-sm">
          Güvenlik Risk Ön Değerlendirme Raporu
        </p>
        <div className="my-5 h-0.5 w-12 bg-red-600" />
        <ul className="space-y-3 text-[10px] leading-4 text-zinc-600 sm:text-xs">
          <li>Kuruluş profili</li>
          <li>Mevcut durum</li>
          <li>Öncelikli değerlendirme alanları</li>
          <li>Önerilen çözümler</li>
        </ul>
        <div className="relative mt-5 h-16 overflow-hidden bg-zinc-200 sm:h-20">
          <Image
            src="/images/panter/corporate-security.jpg"
            alt=""
            fill
            sizes="220px"
            className="object-cover"
          />
        </div>
        <p className="mt-4 text-[9px] font-semibold uppercase leading-4 text-zinc-500">
          PANTER Özel Güvenlik ve Koruma Hizmetleri
        </p>
      </div>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Brand />
          <Link href="/#services" className="text-sm font-semibold text-zinc-700 transition hover:text-red-600">
            Hizmetlere dön
          </Link>
        </div>
      </header>
      <main className="bg-white">
        <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:py-16">
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-red-600 sm:text-sm">
              <span className="h-px w-9 bg-red-600" />
              Risk Analizi
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.5rem]">
              Kuruluşunuzun Güvenlik Risklerini Birlikte Değerlendirelim
            </h1>
            <p className="mt-6 text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
              Her kurumun faaliyet alanı, fiziksel yapısı, insan hareketliliği ve operasyon süreçleri farklı güvenlik riskleri barındırır. PANTER olarak, risk bazlı yaklaşımımızla kuruluşların güvenlik ihtiyaçlarını değerlendirmelerine ve uygun koruma çözümlerini belirlemelerine destek oluyoruz.
            </p>
            <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
              Güvenlik risk ön değerlendirmesi sayesinde mevcut koruma önlemlerinizin genel durumunu inceleyebilir, geliştirilmesi gereken alanları keşfedebilir ve kuruluşunuz için uygun güvenlik hizmetleri hakkında bilgi edinebilirsiniz.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-3 lg:max-w-3xl">
              {[
                { title: "Mevcut Durum Analizi", detail: "Genel uygulama ve süreç değerlendirmesi", icon: ShieldCheck },
                { title: "Risk Ön Değerlendirmesi", detail: "Yanıtlarınıza dayalı önceliklerin belirlenmesi", icon: ClipboardCheck },
                { title: "Özel Çözüm Önerileri", detail: "Kuruluşunuzun ihtiyacına uygun hizmetler", icon: Sparkles },
              ].map(({ title, detail, icon: Icon }) => (
                <div key={title} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-red-600" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold leading-5 text-zinc-900">{title}</h2>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={onStart}
              className="mt-9 inline-flex min-h-14 w-full items-center justify-center gap-3 bg-red-600 px-7 py-4 text-base font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 sm:w-auto"
            >
              Risk Analizi Talep Edin
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <p className="mt-3 text-xs text-zinc-500">Ücretsiz ön değerlendirme · Yanıtlarınız bu tarayıcıda kalır</p>
          </div>
          <div className="overflow-hidden">
            <ReportPreview />
          </div>
        </section>
      </main>
      <footer className="border-t border-zinc-200 bg-white px-4 py-6">
        <div className="mx-auto max-w-7xl">
          <LegalLinks />
          <p className="mt-5 text-center text-xs text-zinc-500">© {new Date().getFullYear()} {company.name}</p>
        </div>
      </footer>
    </>
  );
}

function QuestionCard({
  question,
  answer,
  error,
  onChange,
}: {
  question: Question;
  answer: AnswerValue | undefined;
  error: boolean;
  onChange: (value: AnswerValue) => void;
}) {
  const selected = Array.isArray(answer) ? answer : answer ? [answer] : [];
  const inputType = question.type === "single" ? "radio" : "checkbox";

  return (
    <fieldset
      id={`question-${question.key}`}
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
      aria-describedby={error ? `error-${question.key}` : undefined}
      aria-invalid={error}
    >
      <legend className="w-full pb-4 text-base font-bold leading-6 text-zinc-900 sm:text-lg">
        {question.label}
        <span className="ml-1 text-red-600" aria-hidden="true">*</span>
      </legend>
      {question.type === "multiple" && (
        <p className="mb-3 text-xs text-zinc-500">Birden fazla seçenek işaretleyebilirsiniz.</p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <label
              key={option.value}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition ${
                checked
                  ? "border-red-500 bg-red-50 font-semibold text-zinc-950"
                  : "border-zinc-200 text-zinc-700 hover:border-zinc-400"
              }`}
            >
              <input
                type={inputType}
                name={question.key}
                value={option.value}
                checked={checked}
                onChange={() => {
                  if (question.type === "single") {
                    onChange(option.value);
                  } else {
                    const nextSelection = checked
                      ? selected.filter((value) => value !== option.value)
                      : question.key === "concerns" && option.value === "uncertain"
                        ? [option.value]
                        : question.key === "concerns"
                          ? [...selected.filter((value) => value !== "uncertain"), option.value]
                          : [...selected, option.value];
                    onChange(
                      nextSelection,
                    );
                  }
                }}
                className="h-4 w-4 accent-red-600"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`error-${question.key}`} className="mt-3 text-sm font-medium text-red-700" role="alert">
          Lütfen bu soru için en az bir seçenek belirleyin.
        </p>
      )}
    </fieldset>
  );
}

function Assessment({
  answers,
  onAnswersChange,
  onShowReport,
  onBack,
}: {
  answers: Answers;
  onAnswersChange: (answers: Answers) => void;
  onShowReport: () => void;
  onBack: () => void;
}) {
  const [stageIndex, setStageIndex] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const stage = questionStages[stageIndex];
  const stageQuestions = stage.questions;
  const firstStage = stageIndex === 0;
  const lastStage = stageIndex === questionStages.length - 1;
  const unanswered = stageQuestions.filter((question) => {
    const answer = answers[question.key];
    return !answer || (Array.isArray(answer) && answer.length === 0);
  });

  const updateAnswer = (key: string, value: AnswerValue) => {
    onAnswersChange({ ...answers, [key]: value });
    setShowErrors(false);
  };

  const advance = () => {
    if (unanswered.length) {
      setShowErrors(true);
      document.getElementById(`question-${unanswered[0].key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setShowErrors(false);
    if (lastStage) onShowReport();
    else setStageIndex((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setShowErrors(false);
    if (firstStage) onBack();
    else setStageIndex((current) => current - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Brand />
          <span className="text-xs font-semibold text-zinc-500">Güvenlik Risk Ön Değerlendirmesi</span>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <button
          type="button"
          onClick={goBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {firstStage ? "Tanıtım sayfasına dön" : "Geri"}
        </button>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-600">
                Aşama {stageIndex + 1} / {questionStages.length}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold text-zinc-950 sm:text-3xl">{stage.title}</h1>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{stage.description}</p>
            </div>
            <span className="text-sm font-semibold text-zinc-500">{Math.round(((stageIndex + 1) / questionStages.length) * 100)}%</span>
          </div>
          <div
            className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-100"
            role="progressbar"
            aria-label="Değerlendirme ilerlemesi"
            aria-valuemin={0}
            aria-valuemax={questionStages.length}
            aria-valuenow={stageIndex + 1}
          >
            <div
              className="h-full rounded-full bg-red-600 transition-[width] duration-300"
              style={{ width: `${((stageIndex + 1) / questionStages.length) * 100}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2" aria-label="Değerlendirme aşamaları">
            {questionStages.map((item, index) => (
              <div key={item.title} className={`h-1 rounded-full ${index <= stageIndex ? "bg-red-600" : "bg-zinc-200"}`} />
            ))}
          </div>

          <div className="mt-7 space-y-5">
            {stageQuestions.map((question) => (
              <QuestionCard
                key={question.key}
                question={question}
                answer={answers[question.key]}
                error={showErrors && unanswered.some((item) => item.key === question.key)}
                onChange={(value) => updateAnswer(question.key, value)}
              />
            ))}
          </div>

          <p className="mt-5 text-xs leading-5 text-zinc-500">
            Kapı veya kamera konumu, alarm şifresi, devriye rotası, bina planı ya da başka hassas güvenlik bilgilerini paylaşmayın.
          </p>
          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-zinc-300 px-5 py-3 text-sm font-bold text-zinc-800 transition hover:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Geri
            </button>
            <button
              type="button"
              onClick={advance}
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
            >
              {lastStage ? "Raporu Görüntüle" : "İleri"}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <footer className="mx-auto max-w-5xl px-4 pb-8 print:hidden">
        <LegalLinks />
      </footer>
    </main>
  );
}

function ResultReport({
  answers,
  onEdit,
  onRestart,
}: {
  answers: Answers;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const findings = useMemo(() => getFindings(answers), [answers]);
  const recommendedServices = useMemo(() => getRecommendedServices(answers, findings), [answers, findings]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [contactError, setContactError] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");

  const controls = [
    ["personnel", "Profesyonel güvenlik personeli"],
    ["cameras", "Kamera ve izleme sistemi"],
    ["access", "Ziyaretçi ve araç giriş kontrolü"],
    ["emergency-plan", "Genel acil durum planı"],
    ["regular-review", "Düzenli güvenlik değerlendirmesi"],
  ];

  const requestContact = () => {
    if (!contactName.trim()) {
      setContactError("Lütfen adınızı yazın.");
      return;
    }
    if (!contactEmail.trim() && !contactPhone.trim()) {
      setContactError("Size ulaşabilmemiz için e-posta adresi veya telefon numarası girin.");
      return;
    }
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      setContactError("Geçerli bir e-posta adresi girin.");
      return;
    }
    if (!consent) {
      setContactError("İletişim bilgilerinizin PANTER tarafından dönüş için kullanılmasına onay verin.");
      return;
    }

    const subject = "Profesyonel Güvenlik Risk Analizi Talebi";
    const body = [
      "PANTER yetkililerinden profesyonel güvenlik risk analizi hakkında dönüş rica ediyorum.",
      "",
      `Ad Soyad: ${contactName.trim()}`,
      contactEmail.trim() ? `E-posta: ${contactEmail.trim()}` : "",
      contactPhone.trim() ? `Telefon: ${contactPhone.trim()}` : "",
      "",
      "İletişim bilgilerimin bu talebe yanıt vermek amacıyla kullanılmasına onay veriyorum.",
    ]
      .filter(Boolean)
      .join("\n");

    setMailtoHref(`${company.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setContactError("");
  };

  return (
    <main className="min-h-screen bg-zinc-50 print:bg-white">
      <header className="border-b border-zinc-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Brand />
          <span className="text-xs font-semibold text-zinc-500">Ön Değerlendirme Raporu</span>
        </div>
      </header>
      <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:px-0 print:py-0">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-9 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-col gap-5 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-black print:h-12 print:w-12">
                <Image src="/panter-logo.png" alt="PANTER logosu" fill sizes="56px" className="object-cover" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-600">PANTER Güvenlik</p>
                <h1 className="mt-1 text-2xl font-extrabold leading-tight text-zinc-950 sm:text-3xl">
                  Güvenlik Risk Ön Değerlendirme Raporu
                </h1>
                <p className="mt-2 text-xs text-zinc-500">
                  Rapor tarihi: {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(new Date())}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-2 border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:border-zinc-500"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Yazdır / PDF kaydet
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-11 items-center gap-2 border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:border-zinc-500"
              >
                Yanıtları düzenle
              </button>
            </div>
          </div>

          <section className="mt-7 grid gap-5 sm:grid-cols-2" aria-labelledby="profile-heading">
            <div>
              <h2 id="profile-heading" className="text-lg font-extrabold text-zinc-950">Kuruluş profili</h2>
              <dl className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200">
                {[
                  ["Faaliyet alanı", "sector"],
                  ["Yaklaşık tesis büyüklüğü", "area"],
                  ["Faaliyet saatleri", "hours"],
                  ["Ziyaretçi yoğunluğu", "visitors"],
                  ["Korunması öncelikli unsurlar", "protected"],
                  ["Endişe edilen durumlar", "concerns"],
                  ["Güvenlik beklentisi", "expectation"],
                  ["Profesyonel değerlendirme tercihi", "wants-assessment"],
                ].map(([label, key]) => (
                  <div key={key} className="grid gap-1 px-4 py-3 sm:grid-cols-[0.8fr_1.2fr] sm:gap-3">
                    <dt className="text-xs font-semibold text-zinc-500">{label}</dt>
                    <dd className="text-sm font-medium text-zinc-900">{formatAnswer(key, answers[key])}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-zinc-950">Mevcut güvenlik önlemleri</h2>
              <dl className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200">
                {controls.map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-3 px-4 py-3">
                    <dt className="text-sm text-zinc-700">{label}</dt>
                    <dd className="shrink-0 text-sm font-bold text-zinc-900">{formatAnswer(key, answers[key])}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 rounded-xl bg-zinc-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Mevcut düzen hakkındaki görüşünüz</p>
                <p className="mt-1 text-sm font-semibold text-zinc-900">{formatAnswer("current-view", answers["current-view"])}</p>
              </div>
            </div>
          </section>

          <section className="mt-8" aria-labelledby="findings-heading">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="findings-heading" className="text-xl font-extrabold text-zinc-950">
                  Dikkat edilmesi gereken alanlar ve iyileştirme öncelikleri
                </h2>
                <p className="mt-1 text-sm text-zinc-600">Öncelikler yalnızca verdiğiniz yanıtlardaki mevcut durum göstergelerini yansıtır.</p>
              </div>
              <span className="text-xs font-medium text-zinc-500">Tehdit seviyesi veya güvenlik puanı değildir.</span>
            </div>
            <div className="mt-4 space-y-3">
              {findings.map((finding, index) => (
                <section key={`${finding.title}-${index}`} className="rounded-xl border border-zinc-200 p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-bold text-zinc-950">{finding.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">{finding.detail}</p>
                    </div>
                    <PriorityBadge priority={finding.priority} />
                  </div>
                </section>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-xl border border-red-100 bg-red-50/60 p-5 sm:p-6" aria-labelledby="services-heading">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-700">Yanıtlarınıza göre</p>
            <h2 id="services-heading" className="mt-2 text-xl font-extrabold text-zinc-950">Önerilen PANTER hizmetleri</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {recommendedServices.map((service) => (
                <li key={service} className="flex items-start gap-2 text-sm font-medium leading-6 text-zinc-800">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  {service}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-zinc-600">
              Öneriler seçtiğiniz yanıtlarla eşleşen genel hizmet alanlarıdır; uygulama ve kapsam profesyonel değerlendirmede belirlenir.
            </p>
          </section>

          <aside className="mt-7 border-l-4 border-red-600 bg-zinc-50 px-4 py-4 text-sm leading-6 text-zinc-700" role="note">
            {disclosure}
          </aside>
        </div>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7 print:hidden">
          <div className="flex items-start gap-3">
            <FileText className="mt-1 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-extrabold text-zinc-950">Profesyonel destek alın</h2>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                Bu raporunuzu paylaşmadan, PANTER yetkililerinden profesyonel risk analizi hakkında dönüş isteyebilirsiniz.
                Yanıtlarınız sunucuya gönderilmez ve iletişim talebine eklenmez.
              </p>
            </div>
          </div>
          {!showContactForm ? (
            <button
              type="button"
              onClick={() => setShowContactForm(true)}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 sm:w-auto"
            >
              Profesyonel Risk Analizi Talep Et
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <div className="mt-5 max-w-2xl">
              <p className="mb-4 text-sm font-semibold text-zinc-800">
                İletişim bilgileriniz mevcut PANTER e-posta adresine, yalnızca sizin onayınızla gönderilecek bir talep oluşturmak için kullanılır.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-semibold text-zinc-700 sm:col-span-2">
                  Ad Soyad <span className="sr-only">(zorunlu)</span>
                  <input
                    required
                    autoComplete="name"
                    value={contactName}
                    onChange={(event) => {
                      setContactName(event.target.value);
                      setMailtoHref("");
                    }}
                    className="min-h-11 rounded-lg border border-zinc-300 px-3 py-2 font-normal outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-semibold text-zinc-700">
                  E-posta
                  <input
                    type="email"
                    autoComplete="email"
                    value={contactEmail}
                    onChange={(event) => {
                      setContactEmail(event.target.value);
                      setMailtoHref("");
                    }}
                    className="min-h-11 rounded-lg border border-zinc-300 px-3 py-2 font-normal outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-semibold text-zinc-700">
                  Telefon
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={contactPhone}
                    onChange={(event) => {
                      setContactPhone(event.target.value);
                      setMailtoHref("");
                    }}
                    className="min-h-11 rounded-lg border border-zinc-300 px-3 py-2 font-normal outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </label>
              </div>
              <p className="mt-2 text-xs text-zinc-500">Size ulaşabilmemiz için e-posta veya telefon alanlarından en az birini doldurun.</p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-zinc-700">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked);
                    setMailtoHref("");
                  }}
                  className="mt-1 h-4 w-4 accent-red-600"
                />
                İletişim bilgilerimin, profesyonel değerlendirme talebime yanıt vermek amacıyla PANTER ile paylaşılmasına onay veriyorum.
              </label>
              {contactError && <p className="mt-3 text-sm font-medium text-red-700" role="alert">{contactError}</p>}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                {mailtoHref ? (
                  <a
                    href={mailtoHref}
                    className="inline-flex min-h-12 items-center justify-center gap-2 bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    E-posta uygulamasında taslağı aç
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={requestContact}
                    className="inline-flex min-h-12 items-center justify-center gap-2 bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    Talep e-postasını hazırla
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <a
                  href={company.emailHref}
                  className="inline-flex min-h-12 items-center justify-center border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-800 hover:border-zinc-500"
                >
                  E-posta uygulamasını aç
                </a>
              </div>
            </div>
          )}
          <div className="mt-7 flex flex-col gap-3 border-t border-zinc-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:border-zinc-500"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Yanıtları düzenle
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:border-zinc-500"
            >
              Yeni değerlendirme başlat
            </button>
          </div>
        </section>
        <p className="mt-5 text-center text-xs text-zinc-500 print:hidden">
          Yanıtlar bu sayfada, tarayıcı belleğinde tutulur; sayfadan ayrıldığınızda saklanmaz.
        </p>
      </article>
      <footer className="mx-auto max-w-5xl px-4 pb-8 print:hidden">
        <LegalLinks />
      </footer>
    </main>
  );
}

export default function RiskAnalysis() {
  const [screen, setScreen] = useState<"intro" | "assessment" | "report">("intro");
  const [answers, setAnswers] = useState<Answers>({});

  if (screen === "assessment") {
    return (
      <Assessment
        answers={answers}
        onAnswersChange={setAnswers}
        onShowReport={() => {
          setScreen("report");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onBack={() => setScreen("intro")}
      />
    );
  }

  if (screen === "report") {
    return (
      <ResultReport
        answers={answers}
        onEdit={() => {
          setScreen("assessment");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onRestart={() => {
          setAnswers({});
          setScreen("assessment");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return <Intro onStart={() => setScreen("assessment")} />;
}
