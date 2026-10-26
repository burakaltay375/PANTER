"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  FileText,
  Handshake,
  ImageIcon,
  Mail,
  MapPin,
  Menu,
  Paperclip,
  Pause,
  Phone,
  Play,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { company, heroSlides, projectReferences, serviceShowcases } from "@/content/site";
import { LegalLinks } from "@/components/LegalLinks";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const navItems = [
  { label: "Biz kimiz", href: "#about" },
  { label: "Hizmetler", href: "#services" },
  { label: "Referanslar", href: "#references" },
  { label: "İletişim", href: "#contact" },
];

type ChatAttachment = {
  id: string;
  file_name: string;
  mime_type: string;
  data_uri: string;
  size: number;
};

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
  attachments?: ChatAttachment[];
};

type ChatMode = "general" | "quotation" | "recruitment" | "inspection" | "operationEvent";
type AdminRequestType = "quotation" | "recruitment" | "inspection";
type LeadPayload = {
  attachments?: ChatAttachment[];
} & Record<string, string | ChatAttachment[] | undefined>;

type LeadField = {
  key: string;
  label: string;
  prompt: string;
  optional?: boolean;
};

const ACCEPTED_CHAT_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ACCEPTED_CHAT_FILE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".doc", ".docx"];
const MAX_CHAT_FILE_BYTES = 8 * 1024 * 1024;

const initialPanterMessage =
  "Merhaba ben Panter. Panter Güvenlik hakkında merak ettiklerinizi cevaplamakla görevliyim. Nasıl yardımcı olabilirim?";

const quotationFields: LeadField[] = [
  { key: "name", label: "Ad Soyad", prompt: "Teklif talebi oluşturalım. Adınızı ve soyadınızı yazar mısınız?" },
  { key: "phone", label: "Telefon", prompt: "Telefon numaranızı paylaşır mısınız?" },
  { key: "email", label: "E-posta", prompt: "E-posta adresinizi yazar mısınız?" },
  { key: "company", label: "Şirket", prompt: "Şirket adınızı yazabilirsiniz. Şirket yoksa 'geç' yazabilirsiniz.", optional: true },
  { key: "city", label: "Şehir", prompt: "Hizmet almak istediğiniz şehir hangisi?" },
  { key: "service", label: "Talep Edilen Hizmet", prompt: "Hangi hizmet için teklif istiyorsunuz? Örneğin tesis güvenliği, VIP koruma, etkinlik güvenliği, CCTV veya alarm sistemi." },
  { key: "notes", label: "Ek Notlar", prompt: "Eklemek istediğiniz not var mı? Yoksa 'yok' yazabilirsiniz.", optional: true },
];

const recruitmentFields: LeadField[] = [
  { key: "cv", label: "CV", prompt: "İş başvurusu için CV dosyanızı PDF, DOCX veya fotoğraf olarak ekleyin (ataç ikonu). Dosyayı ekledikten sonra Gönder'e basın." },
  { key: "name", label: "Ad Soyad", prompt: "Adınızı ve soyadınızı yazar mısınız?" },
  { key: "phone", label: "Telefon", prompt: "Telefon numaranızı paylaşır mısınız?" },
  { key: "email", label: "E-posta", prompt: "E-posta adresinizi yazar mısınız?" },
  { key: "license", label: "Güvenlik Lisansı", prompt: "Özel güvenlik kimlik kartınız / lisansınız var mı?" },
  { key: "experience", label: "Deneyim", prompt: "Güvenlik alanındaki deneyiminizi kısaca yazar mısınız?" },
];

const inspectionFields: LeadField[] = [
  { key: "company", label: "Şirket", prompt: "İnceleme talebi için şirket adınızı paylaşır mısınız?" },
  { key: "name", label: "Yetkili Kişi", prompt: "Görüşülecek yetkili kişinin adını yazar mısınız?" },
  { key: "phone", label: "Telefon", prompt: "Telefon numaranızı paylaşır mısınız?" },
  { key: "email", label: "E-posta", prompt: "E-posta adresinizi yazar mısınız?" },
  { key: "projectName", label: "Proje Adı", prompt: "İncelenecek projenin adını yazar mısınız?", optional: true },
  { key: "projectAddress", label: "Proje Adresi", prompt: "Proje adresini paylaşır mısınız?" },
  { key: "city", label: "Şehir", prompt: "Projenin bulunduğu şehir hangisi?" },
  { key: "personnelCount", label: "Güvenlik Personeli Sayısı", prompt: "Mevcut veya planlanan güvenlik personeli sayısı kaç?" },
  { key: "currentServices", label: "Mevcut Güvenlik Hizmetleri", prompt: "Şu anda hangi güvenlik hizmetleri kullanılıyor? Yoksa 'yok' yazabilirsiniz.", optional: true },
  { key: "facilityType", label: "Tesis Türü", prompt: "Tesis türü nedir? Örneğin fabrika, AVM, site, otel, hastane veya ofis." },
  { key: "reason", label: "İnceleme Nedeni", prompt: "İnceleme talebinizin nedeni nedir? Örneğin zayıf noktaları bulmak, risk analizi, proje revizyonu veya denetim." },
  { key: "preferredDate", label: "Tercih Edilen Tarih", prompt: "İnceleme için tercih ettiğiniz tarih nedir?" },
  { key: "preferredTime", label: "Tercih Edilen Saat", prompt: "İnceleme için tercih ettiğiniz saat nedir?" },
  { key: "notes", label: "Ek Notlar", prompt: "Eklemek istediğiniz not var mı? Yoksa 'yok' yazabilirsiniz.", optional: true },
];

const operationEventFields: LeadField[] = [
  { key: "eventType", label: "Etkinlik Türü", prompt: "Operasyon takvimi için etkinlik türünü belirtir misiniz? Toplantı, eğitim, saha keşfi veya iç toplantı olabilir." },
  { key: "title", label: "Başlık", prompt: "Takvim etkinliği için kısa bir başlık yazar mısınız?" },
  { key: "date", label: "Tarih", prompt: "Etkinlik tarihi nedir? Mümkünse YYYY-MM-DD olarak yazın." },
  { key: "start_time", label: "Başlangıç Saati", prompt: "Başlangıç saatini paylaşır mısınız?" },
  { key: "end_time", label: "Bitiş Saati", prompt: "Bitiş saatini paylaşır mısınız?", optional: true },
  { key: "customer", label: "Müşteri", prompt: "Müşteri veya şirket adını paylaşır mısınız?", optional: true },
  { key: "project", label: "Proje", prompt: "İlgili proje adı nedir?", optional: true },
  { key: "address", label: "Adres", prompt: "Adres veya lokasyon bilgisini paylaşır mısınız?", optional: true },
  { key: "notes", label: "Notlar", prompt: "Ek not var mı? Yoksa 'yok' yazabilirsiniz.", optional: true },
];

const inspectionStatuses = [
  "Pending Inspection",
  "Scheduled",
  "Inspector Assigned",
  "Inspection In Progress",
  "Inspection Completed",
  "Report Uploaded",
  "Cancelled",
];

function formatLeadSummary(title: string, fields: LeadField[], data: LeadPayload) {
  const lines = [
    ...fields.map((field) => {
      const value = data[field.key];
      const display = typeof value === "string" && value ? value : field.optional ? "Belirtilmedi" : "-";
      return `${field.label}: ${display}`;
    }),
  ];
  if (data.attachments?.length) {
    lines.push(`Ekler: ${data.attachments.map((file) => file.file_name).join(", ")}`);
  }
  return title ? [title, ...lines].join("\n") : lines.join("\n");
}

function saveLocalRequest(type: string, payload: LeadPayload) {
  if (typeof window === "undefined") return;
  const key = "panter-ai-requests";
  const current = JSON.parse(window.localStorage.getItem(key) || "[]") as Array<Record<string, unknown>>;
  current.push({ type, payload, createdAt: new Date().toISOString() });
  window.localStorage.setItem(key, JSON.stringify(current));
}

async function saveAdminRequest(type: AdminRequestType, payload: LeadPayload) {
  const apiBase = (process.env.NEXT_PUBLIC_PANTER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "");

  try {
    const response = await fetch(`${apiBase}/panter/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, payload, source: "panter-ai" }),
    });

    if (!response.ok) {
      throw new Error(`Panter admin request failed: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.warn("Panter admin backend unavailable, request saved locally.", error);
    saveLocalRequest(type, payload);
    return false;
  }
}

async function saveOperationEvent(payload: LeadPayload) {
  const apiBase = (process.env.NEXT_PUBLIC_PANTER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
  const asText = (value: string | ChatAttachment[] | undefined) => (typeof value === "string" ? value : undefined);

  try {
    const response = await fetch(`${apiBase}/panter/operation-events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: asText(payload.title) || asText(payload.eventType) || "Panter AI Operasyon Etkinliği",
        description: asText(payload.notes) || asText(payload.eventType),
        date: asText(payload.date) || asText(payload.preferredDate),
        start_time: asText(payload.start_time) || asText(payload.preferredTime),
        end_time: asText(payload.end_time),
        event_type: asText(payload.eventType) || "Other",
        status: "Pending",
        priority: "Medium",
        customer: asText(payload.customer) || asText(payload.company) || asText(payload.name),
        project: asText(payload.project) || asText(payload.projectName),
        address: asText(payload.address) || asText(payload.projectAddress),
        notes: asText(payload.notes),
        attachments: (payload.attachments || []).map(({ file_name, mime_type, data_uri }) => ({
          file_name,
          mime_type,
          data_uri,
        })),
      }),
    });

    if (!response.ok) {
      throw new Error(`Panter operation event failed: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.warn("Panter operation calendar backend unavailable.", error);
    saveLocalRequest("operationEvent", payload);
    return false;
  }
}

async function saveChatMessages(
  sessionId: string,
  messages: Array<Pick<ChatMessage, "role" | "text">>,
) {
  const apiBase = (process.env.NEXT_PUBLIC_PANTER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
  const records = messages.map(({ role, text }) => ({
    id: crypto.randomUUID(),
    role,
    content: text,
  }));

  for (let offset = 0; offset < records.length; offset += 20) {
    const response = await fetch(`${apiBase}/panter/chat/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        messages: records.slice(offset, offset + 20),
      }),
    });
    if (!response.ok) {
      throw new Error(`Panter conversation history save failed: ${response.status}`);
    }
  }
}

function isAcceptedChatFile(file: File) {
  const lowerName = file.name.toLowerCase();
  const extensionOk = ACCEPTED_CHAT_FILE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const mimeOk = !file.type || ACCEPTED_CHAT_FILE_TYPES.includes(file.type);
  return extensionOk && mimeOk;
}

function readFileAsDataUri(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Dosya okunamadı"));
    reader.readAsDataURL(file);
  });
}

async function filesToAttachments(files: FileList | File[]) {
  const list = Array.from(files);
  const attachments: ChatAttachment[] = [];

  for (const file of list) {
    if (!isAcceptedChatFile(file)) {
      throw new Error(`Desteklenmeyen dosya: ${file.name}. Fotoğraf, PDF veya DOCX yükleyin.`);
    }
    if (file.size > MAX_CHAT_FILE_BYTES) {
      throw new Error(`${file.name} çok büyük. En fazla 8 MB yükleyebilirsiniz.`);
    }
    attachments.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file_name: file.name,
      mime_type: file.type || "application/octet-stream",
      data_uri: await readFileAsDataUri(file),
      size: file.size,
    });
  }

  return attachments;
}

function downloadAttachment(attachment: ChatAttachment) {
  const link = document.createElement("a");
  link.href = attachment.data_uri;
  link.download = attachment.file_name || "panter-dosya";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageAttachment(attachment: ChatAttachment) {
  return attachment.mime_type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(attachment.file_name);
}

function ChatAttachmentList({
  attachments,
  tone = "light",
}: {
  attachments: ChatAttachment[];
  tone?: "light" | "dark";
}) {
  if (!attachments.length) return null;

  return (
    <div className="mt-3 space-y-2">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className={`overflow-hidden rounded-xl border ${tone === "dark" ? "border-white/25 bg-white/10" : "border-zinc-200 bg-white"}`}
        >
          {isImageAttachment(attachment) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={attachment.data_uri} alt={attachment.file_name} className="max-h-40 w-full object-cover" />
          ) : null}
          <div className="flex items-center gap-2 px-3 py-2">
            {isImageAttachment(attachment) ? (
              <ImageIcon className={`h-4 w-4 shrink-0 ${tone === "dark" ? "text-cyan-100" : "text-red-600"}`} />
            ) : (
              <FileText className={`h-4 w-4 shrink-0 ${tone === "dark" ? "text-cyan-100" : "text-red-600"}`} />
            )}
            <div className="min-w-0 flex-1">
              <p className={`truncate text-xs font-semibold ${tone === "dark" ? "text-white" : "text-zinc-900"}`}>{attachment.file_name}</p>
              <p className={`text-[11px] ${tone === "dark" ? "text-white/70" : "text-zinc-500"}`}>{formatFileSize(attachment.size)}</p>
            </div>
            <button
              type="button"
              onClick={() => downloadAttachment(attachment)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                tone === "dark" ? "bg-white/15 text-white hover:bg-white/25" : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
              }`}
              aria-label={`${attachment.file_name} dosyasını indir`}
            >
              <Download className="h-3.5 w-3.5" />
              İndir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function adminSaveMessage(savedToBackend: boolean) {
  return savedToBackend
    ? "Talep admin paneline gönderildi."
    : "Backend şu anda erişilemediği için talep geçici olarak tarayıcıda saklandı.";
}

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function extractInfo(message: string, mode: ChatMode) {
  const normalized = normalizeText(message);
  const info: Record<string, string> = {};
  const email = message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const phone = message.match(/(?:\+?90\s*)?(?:0\s*)?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/)?.[0];
  const cityMatch = message.match(/(?:şehir|sehir|il|lokasyon|konum)\s*[:=-]?\s*([A-Za-zÇĞİÖŞÜçğıöşü\s]{2,30})(?=,|\.|;|$)/i);
  const companyMatch = message.match(/(?:şirket|sirket|firma|kurum)\s*[:=-]?\s*([A-Za-z0-9ÇĞİÖŞÜçğıöşü\s.&-]{2,50})(?=,|\.|;|$)/i);
  const nameMatch = message.match(/(?:adım|adim|ad soyad|ismim|ben)\s*[:=-]?\s*([A-Za-zÇĞİÖŞÜçğıöşü\s]{3,40})(?=,|\.|;|$)/i);
  const personnelMatch = normalized.match(/(\d+)\s*(?:personel|guvenlik|gorevli|kişi|kisi)/);
  const timeMatch = message.match(/\b([01]?\d|2[0-3])[:.][0-5]\d\b|\b([01]?\d|2[0-3])\s*(?:de|da)\b/i);
  const dateMatch = message.match(/\b\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?\b|(?:pazartesi|salı|sali|çarşamba|carsamba|perşembe|persembe|cuma|cumartesi|pazar|yarın|yarin|haftaya|bugün|bugun)/i);
  const addressMatch = message.match(/(?:adres|adresi|lokasyon|konum)\s*[:=-]?\s*([^.;\n]{5,90})/i);
  const projectMatch = message.match(/(?:proje adı|proje adi|proje)\s*[:=-]?\s*([A-Za-z0-9ÇĞİÖŞÜçğıöşü\s.&-]{2,60})(?=,|\.|;|$)/i);

  if (email) info.email = email;
  if (phone) info.phone = phone;
  if (cityMatch?.[1]) info.city = cityMatch[1].trim();
  if (companyMatch?.[1]) info.company = companyMatch[1].trim();
  if (nameMatch?.[1]) info.name = nameMatch[1].trim();
  if (personnelMatch?.[1]) info.personnelCount = personnelMatch[1];
  if (timeMatch?.[0]) {
    info.preferredTime = timeMatch[0].trim();
    info.start_time = timeMatch[0].trim();
  }
  if (dateMatch?.[0]) {
    info.preferredDate = dateMatch[0].trim();
    info.date = dateMatch[0].trim();
  }
  if (addressMatch?.[1]) {
    info.projectAddress = addressMatch[1].trim();
    info.address = addressMatch[1].trim();
  }
  if (projectMatch?.[1]) {
    info.projectName = projectMatch[1].trim();
    info.project = projectMatch[1].trim();
  }

  const serviceKeywords = [
    "tesis güvenliği",
    "tesis guvenligi",
    "özel güvenlik",
    "ozel guvenlik",
    "vip koruma",
    "yakın koruma",
    "yakin koruma",
    "etkinlik güvenliği",
    "etkinlik guvenligi",
    "cctv",
    "kamera",
    "alarm",
    "mobil devriye",
    "kurumsal güvenlik",
    "kurumsal guvenlik",
  ];
  const service = serviceKeywords.find((keyword) => normalized.includes(normalizeText(keyword)));
  if (service) info.service = service;

  if (mode === "recruitment") {
    if (normalized.includes("cv")) info.cv = message;
    if (normalized.includes("lisans") || normalized.includes("kimlik kart")) info.license = message;
    if (normalized.includes("deneyim") || normalized.includes("tecrube") || normalized.includes("tecrübe") || /\d+\s*yil/.test(normalized)) {
      info.experience = message;
    }
  }

  if (mode === "inspection") {
    const facilityTypes = [
      ["fabrika", "Fabrika"],
      ["factory", "Fabrika"],
      ["avm", "Alışveriş Merkezi"],
      ["alisveris merkezi", "Alışveriş Merkezi"],
      ["shopping mall", "Alışveriş Merkezi"],
      ["site", "Residential Site"],
      ["residential", "Residential Site"],
      ["konut", "Residential Site"],
      ["otel", "Otel"],
      ["hotel", "Otel"],
      ["hastane", "Hastane"],
      ["hospital", "Hastane"],
      ["ofis", "Ofis"],
      ["office", "Ofis"],
      ["depo", "Depo"],
      ["lojistik", "Lojistik Tesisi"],
      ["okul", "Eğitim Kurumu"],
    ] as const;
    const facility = facilityTypes.find(([keyword]) => normalized.includes(keyword));
    if (facility) info.facilityType = facility[1];

    const reasons = [
      ["zayif", "Güvenlik zayıf noktalarının belirlenmesi"],
      ["eksik", "Eksik güvenlik önlemlerinin tespiti"],
      ["risk", "Risk analizi"],
      ["denetim", "Güvenlik denetimi"],
      ["audit", "Güvenlik denetimi"],
      ["inceleme", "Proje incelemesi"],
      ["kontrol", "Proje kontrolü"],
      ["revizyon", "Proje revizyonu"],
    ] as const;
    const reason = reasons.find(([keyword]) => normalized.includes(keyword));
    if (reason) info.reason = reason[1];

    if (service) info.currentServices = service;
  }

  if (mode === "operationEvent") {
    const eventTypes = [
      ["saha keşfi", "Site Survey"],
      ["saha kesfi", "Site Survey"],
      ["site survey", "Site Survey"],
      ["keşif", "Site Survey"],
      ["kesif", "Site Survey"],
      ["eğitim", "Employee Training"],
      ["egitim", "Employee Training"],
      ["training", "Employee Training"],
      ["iç toplantı", "Internal Meeting"],
      ["ic toplanti", "Internal Meeting"],
      ["internal meeting", "Internal Meeting"],
      ["toplantı", "Customer Meeting"],
      ["toplanti", "Customer Meeting"],
      ["meeting", "Customer Meeting"],
      ["bakım", "Equipment Maintenance"],
      ["bakim", "Equipment Maintenance"],
      ["maintenance", "Equipment Maintenance"],
      ["hatırlatma", "Reminder"],
      ["hatirlatma", "Reminder"],
      ["reminder", "Reminder"],
    ] as const;
    const eventType = eventTypes.find(([keyword]) => normalized.includes(keyword));
    if (eventType) info.eventType = eventType[1];
    if (!info.title) info.title = message.slice(0, 70);
    if (info.company) info.customer = info.company;
  }

  return info;
}

function getMissingField(fields: LeadField[], data: LeadPayload) {
  return fields.find((field) => {
    const value = data[field.key];
    return !field.optional && !(typeof value === "string" && value.trim());
  });
}

function mergeLeadData(current: LeadPayload, message: string, mode: ChatMode, activeField?: LeadField): LeadPayload {
  const normalized = normalizeText(message);
  const extracted = extractInfo(message, mode);
  const next: LeadPayload = { ...current, ...extracted };

  if (activeField && !(typeof next[activeField.key] === "string" && next[activeField.key])) {
    const skipOptional = activeField.optional && ["gec", "geç", "yok", "hayir", "hayır"].includes(normalized);
    next[activeField.key] = skipOptional ? "" : message;
  }

  return next;
}

function withChatAttachments(data: LeadPayload, files: ChatAttachment[]): LeadPayload {
  const merged = [...(data.attachments || []), ...files];
  const next: LeadPayload = { ...data, attachments: merged };
  if (files.length && !(typeof next.cv === "string" && next.cv)) {
    next.cv = files.map((file) => file.file_name).join(", ");
  }
  return next;
}

function getPanterResponse(question: string) {
  const normalized = normalizeText(question);

  const hasAny = (words: string[]) => words.some((word) => normalized.includes(word));

  if (hasAny(["ogren", "öğren", "egit ai", "admin", "bilgi ekle", "dokuman", "pdf", "politika"])) {
    return "Panter AI yalnızca yetkili yöneticiler tarafından eğitilebilir. Yeni bilgi, doküman veya politika eklemek için admin paneli gerekir. Ziyaretçilerden gelen bilgiler otomatik olarak öğrenilmez.";
  }

  if (hasAny(["inceleme", "denetim", "audit", "risk analizi", "proje kontrol", "proje inceleme", "zayif nokta", "zayıf nokta", "guvenlik acigi", "güvenlik açığı"])) {
    return "Güvenlik projenizi incelemek için Panter saha keşif / denetim talebi oluşturabilir. Şirket, yetkili kişi, iletişim, proje adresi, tesis türü, personel sayısı ve tercih edilen tarih-saat bilgileriyle randevu planlanır.";
  }

  if (hasAny(["basvuru", "iş", "is", "kariyer", "cv", "eleman", "çalışmak", "calismak"])) {
    return "İş başvurusu için CV, ad soyad, telefon ve e-posta bilgileri gerekir. Değerlendirme yalnızca görevle ilgili niteliklere göre yapılır; yaş, cinsiyet, din, ırk, uyruk veya engellilik gibi korunan özellikler dikkate alınmaz.";
  }

  if (hasAny(["hizmet", "ne yapi", "ne yap", "neler", "alan"])) {
    return "Panter; özel güvenlik, VIP koruma, etkinlik güvenliği, CCTV, alarm sistemleri, mobil devriye, kurumsal güvenlik, tesis güvenliği ve risk danışmanlığı konularında destek olabilir.";
  }

  if (hasAny(["iletisim", "telefon", "mail", "e posta", "adres", "ulas"])) {
    return `Panter ile iletişime geçmek için ${company.phone} numarasını arayabilir, ${company.email} adresine e-posta gönderebilir veya sayfadaki iletişim formunu doldurabilirsiniz.`;
  }

  if (hasAny(["teklif", "fiyat", "ucret", "maliyet", "kac para"])) {
    return "Fiyat bilgisi uydurmam doğru olmaz. Teklif; şehir, hizmet türü, personel sayısı, görev süresi ve risk seviyesine göre hazırlanır. İsterseniz teklif talebi oluşturmanıza yardımcı olabilirim.";
  }

  if (hasAny(["egitim", "kurs", "sertifika", "personel", "guvenlik gorevlisi"])) {
    return "Panter personel yapısında eğitim, disiplin, temsil kabiliyeti, dikkat, kriz yönetimi ve görev bilinci önemlidir. Personel ihtiyacınıza göre uygun ekip planlaması yapılabilir.";
  }

  if (hasAny(["tesis", "site", "fabrika", "avm", "otel", "ofis", "depo", "lojistik"])) {
    return "Tesis güvenliğinde giriş-çıkış kontrolü, devriye planı, ziyaretçi yönetimi, kamera takibi, olay raporlama ve acil durum prosedürleri birlikte değerlendirilir.";
  }

  if (hasAny(["yakin koruma", "koruma", "vip", "yonetici", "transfer"])) {
    return "Yakın koruma hizmetinde kişinin günlük programı, ulaşım rotası, risk seviyesi ve gizlilik ihtiyacı analiz edilerek güvenli hareket planı hazırlanır.";
  }

  if (hasAny(["kamera", "alarm", "teknoloji", "izleme", "uzaktan"])) {
    return "CCTV, alarm sistemleri, uzaktan izleme ve olay kayıt süreçleri saha güvenliğini destekler. Net kapsam için keşif ve ihtiyaç analizi yapılması önerilir.";
  }

  if (hasAny(["etkinlik", "organizasyon", "konser", "toplanti", "dugun"])) {
    return "Etkinlik güvenliğinde giriş kontrolü, kalabalık yönetimi, VIP alan güvenliği, yönlendirme ve acil durum planlaması yapılır.";
  }

  if (hasAny(["merhaba", "selam", "iyi gunler", "nasilsin"])) {
    return "Merhaba, ben Panter. Size Panter Güvenlik hizmetleri, teklif süreci, iletişim bilgileri veya güvenlik planlaması hakkında yardımcı olabilirim.";
  }

  return `“${question}” sorunuzla ilgili yardımcı olayım. Bu konu daha çok hizmetler, teklif, iletişim, personel, tesis güvenliği veya yakın koruma başlıklarından hangisiyle ilgili?`;
}

function LogoBlock({
  inverse = false,
  header = false,
}: {
  inverse?: boolean;
  header?: boolean;
}) {
  return (
    <a
      href="#top"
      aria-label={`${company.name} ana sayfa`}
      className="flex shrink-0 items-center gap-3"
    >
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-black ${
          header ? "h-14 w-14 sm:h-16 sm:w-16" : "h-16 w-24"
        }`}
      >
        <Image
          src="/panter-logo.png"
          alt=""
          width={header ? 128 : 192}
          height={128}
          className="h-full w-full object-cover"
          priority={header}
        />
      </span>
      <span
        className={
          header
            ? "max-w-[220px] text-sm font-bold uppercase leading-tight tracking-wide text-white sm:text-base"
            : `hidden max-w-[260px] text-sm font-bold uppercase leading-tight tracking-wide md:block ${
                inverse ? "text-white" : "text-zinc-900"
              }`
        }
      >
        {company.name}
        {header && (
          <span className="mt-1 hidden text-[11px] font-medium tracking-[0.12em] text-zinc-400 sm:block">
            PROFESYONEL GÜVENLİK HİZMETLERİ
          </span>
        )}
      </span>
    </a>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-t-2 border-red-600 bg-zinc-950 text-white shadow-lg shadow-black/20">
      <nav
        aria-label="Ana menü"
        className="mx-auto flex min-h-[84px] max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <LogoBlock header />

        <div className="hidden items-center gap-7 xl:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="py-3 text-sm font-semibold text-zinc-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="#contact"
            className="hidden items-center justify-center gap-2 bg-red-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:inline-flex"
          >
            Teklif Al
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-red-500 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        hidden={!open}
        className="border-t border-white/10 bg-zinc-900 px-4 py-3 xl:hidden"
      >
        <div className="mx-auto flex max-w-7xl flex-col sm:px-2">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-white/10 px-2 py-4 text-base font-semibold text-zinc-100 transition-colors hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 bg-red-600 px-5 py-3 font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            Teklif Al
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const slide = heroSlides[activeSlide];

  const goToPreviousSlide = () => {
    setActiveSlide((current) => (current - 1 + heroSlides.length) % heroSlides.length);
  };
  const goToNextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;

    const interval = window.setInterval(
      () => setActiveSlide((current) => (current + 1) % heroSlides.length),
      6000,
    );
    return () => window.clearInterval(interval);
  }, [isPaused, prefersReducedMotion]);

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      onTouchStart={(event) => {
        touchStartX.current = event.touches.item(0)?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const startX = touchStartX.current;
        const endX = event.changedTouches.item(0)?.clientX;
        if (startX !== null && endX !== undefined && Math.abs(startX - endX) >= 40) {
          if (startX > endX) goToNextSlide();
          else goToPreviousSlide();
        }
        touchStartX.current = null;
      }}
      className="relative isolate flex min-h-[680px] items-end overflow-hidden bg-zinc-950 sm:min-h-[620px] sm:items-center lg:min-h-[680px]"
    >
      <div className="absolute inset-0 z-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.image}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.7 }}
            className="absolute inset-0"
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={activeSlide === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: slide.objectPosition }}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-b from-zinc-950/15 via-zinc-950/40 to-zinc-950/95 sm:bg-gradient-to-r sm:from-zinc-950 sm:via-zinc-950/80 sm:to-zinc-950/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-t from-zinc-950/70 via-transparent to-zinc-950/15"
      />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-3xl text-white">
          <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-red-400 sm:text-sm">
            <span aria-hidden="true" className="h-px w-9 bg-red-500" />
            PANTER SECURITY
          </p>
          <h1
            id="hero-title"
            aria-live="off"
            className="max-w-3xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
          >
            {slide.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-200 sm:text-xl sm:leading-9">
            {slide.subtitle}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#contact"
              className="inline-flex min-h-14 items-center justify-center gap-3 bg-red-600 px-7 py-4 text-base font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              Teklif Al
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex min-h-14 items-center justify-center border border-white/60 bg-zinc-950/30 px-7 py-4 text-base font-bold text-white transition-colors hover:border-white hover:bg-white hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              Hizmetlerimizi İncele
            </a>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-4 sm:bottom-7">
        <button
          type="button"
          aria-label={isPaused ? "Slayt gösterisini sürdür" : "Slayt gösterisini duraklat"}
          onClick={() => setIsPaused((paused) => !paused)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {isPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-label="Önceki görsel"
          onClick={goToPreviousSlide}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Kapak görselleri">
          {heroSlides.map((item, index) => (
            <button
              key={item.image}
              type="button"
              aria-label={`${index + 1}. görsele geç: ${item.title}`}
              aria-current={activeSlide === index ? "true" : undefined}
              onClick={() => setActiveSlide(index)}
              className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeSlide === index ? "w-8 bg-red-500" : "w-2.5 bg-white/65 hover:bg-white"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Sonraki görsel"
          onClick={goToNextSlide}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function IntroStats() {
  return (
    <section id="about" className="bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative aspect-[4/3] overflow-hidden bg-zinc-200 shadow-lg"
          >
            <Image
              src="/images/panter/corporate-security.jpg"
              alt="PANTER güvenlik personelinin eğitim toplantısı"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">PANTER SECURITY</p>
            <h2 className="mt-3 text-3xl font-extrabold uppercase leading-tight text-zinc-950 sm:text-4xl">Biz kimiz?</h2>
            <p className="mt-5 text-base leading-7 text-zinc-700">
              {company.name}; kurumsal güvenlik, tesis koruma ve özel güvenlik hizmetlerinde çözüm ortağınızdır.
              Eğitimli ekipleri, saha ihtiyaçlarına göre planlanan operasyonları ve teknoloji destekli çözümleri bir araya getirir.
            </p>
          </motion.div>
        </div>

      </div>
    </section>
  );
}

const panterAdvantages = [
  {
    title: "İhtiyaca Uygun Çözümler",
    description: "Her tesisin ve kurumun güvenlik yapısına uygun planlama yaklaşımı.",
    icon: Building2,
  },
  {
    title: "Profesyonel Operasyon Disiplini",
    description: "Görev planlaması, koordinasyon ve saha düzenine önem veren hizmet anlayışı.",
    icon: ClipboardCheck,
  },
  {
    title: "Teknoloji Destekli Yaklaşım",
    description:
      "Uygun alanlarda izleme, değerlendirme ve destekleyici güvenlik sistemleriyle bütünleşik yaklaşım.",
    icon: Cpu,
  },
  {
    title: "Kurumsal Güven ve Süreklilik",
    description: "Düzenli, planlı ve uzun vadeli hizmet yapısına odaklanan profesyonel destek.",
    icon: Handshake,
  },
];

function WhyPanter() {
  return (
    <section className="bg-zinc-50 py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">Güvenilir çözüm ortağınız</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-zinc-950 sm:text-4xl">
              Neden PANTER Güvenlik?
            </h2>
            <p className="mt-4 text-base leading-7 text-zinc-700">
              PANTER Özel Güvenlik ve Koruma Hizmetleri, kurumların güvenlik ihtiyaçlarını yalnızca personel desteğiyle değil; planlama, koordinasyon ve saha ihtiyaçlarına uygun çözümlerle ele alır. Her kurumun çalışma düzeni ve risk profili farklıdır. Bu nedenle sunduğumuz hizmet anlayışı, ihtiyaçları doğru anlamaya ve uygulanabilir güvenlik çözümleri oluşturmaya dayanır.
            </p>
            <Link
              href="/#contact"
              className="mt-6 inline-flex items-center gap-2 bg-red-700 px-5 py-3 font-bold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
            >
              Teklif Al <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {panterAdvantages.map(({ title, description, icon: Icon }, index) => (
              <motion.article
                key={title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <span className="grid h-11 w-11 place-items-center bg-red-50 text-red-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold leading-snug text-zinc-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="bg-zinc-100 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">Hizmetlerimiz</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight text-zinc-950 sm:text-4xl">
            Kuruluşunuzun güvenlik ihtiyaçlarına uygun çözümler
          </h2>
          <p className="mt-5 text-lg leading-8 text-zinc-700">
            İnsan, teknoloji ve operasyon disiplinini bir araya getiren sade, güçlü ve kurumsal güvenlik hizmetleri.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {serviceShowcases.map((service, index) => (
            <motion.article
              key={service.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: (index % 3) * 0.07 }}
              className="flex h-full flex-col overflow-hidden border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                href={service.href}
                aria-label={`${service.title} hizmet detaylarını inceleyin`}
                className="group flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
              >
                <div className="relative aspect-[16/10] bg-zinc-200">
                  <Image
                    src={service.image}
                    alt={service.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="text-xl font-extrabold leading-snug text-zinc-950">{service.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-zinc-600">{service.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-red-700 group-hover:text-red-800">
                    Hizmet detaylarını incele
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
              {service.assessmentHref && (
                <Link
                  href={service.assessmentHref}
                  className="mx-5 mb-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-zinc-700 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 sm:mx-6"
                >
                  Ücretsiz Risk Analizi
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </motion.article>
          ))}
        </div>

        <div id="references" className="mt-16 border-t border-zinc-300 pt-14">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">Bazı referanslarımız</p>
            <h3 className="mt-3 text-3xl font-extrabold text-zinc-950">Örnek Risk danışmanlığı projelerimiz</h3>
            <p className="mt-4 text-lg leading-8 text-zinc-700">
              Tesis güvenliği ve risk danışmanlığı kapsamında hizmet verdiğimiz seçili lokasyonlardan bazıları.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {projectReferences.map((reference, index) => (
              <motion.article
                key={reference.name}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="group relative aspect-[4/3] overflow-hidden bg-zinc-900 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Image
                  src={reference.image}
                  alt={reference.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-lg font-extrabold leading-snug text-white drop-shadow-sm">{reference.name}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="bg-white py-14">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-red-600 p-8 text-white">
          <h2 className="text-3xl font-extrabold">İletişim</h2>
          <p className="mt-4 leading-7 text-red-50">Güvenlik ihtiyaçlarınız için Panter ekibiyle iletişime geçin.</p>
          <div className="mt-8 space-y-4">
            <a
              href={company.phoneHref}
              className="flex items-center gap-3 transition hover:underline"
              aria-label={`${company.phone} numarasını ara`}
            >
              <Phone className="h-5 w-5 shrink-0" />
              {company.phone}
            </a>
            <a
              href={company.gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 transition hover:underline"
              aria-label={`${company.email} adresine e-posta gönder`}
            >
              <Mail className="h-5 w-5 shrink-0" />
              {company.email}
            </a>
            <a
              href={company.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 transition hover:underline"
              aria-label="Adresi Google Haritalar'da aç"
            >
              <MapPin className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{company.address}</span>
            </a>
          </div>
        </div>
        <form className="grid gap-4 bg-zinc-100 p-8 text-zinc-950">
          {["Ad Soyad", "Şirket", "E-posta", "Telefon"].map((label) => (
            <label key={label} className="grid gap-2 text-sm font-semibold text-zinc-700">
              {label}
              <input className="border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-red-600" placeholder={label} />
            </label>
          ))}
          <label className="grid gap-2 text-sm font-semibold text-zinc-700">
            Mesaj
            <textarea className="min-h-32 border border-zinc-300 bg-white px-4 py-3 outline-none transition focus:border-red-600" placeholder="Güvenlik ihtiyacınızı kısaca anlatın" />
          </label>
          <button type="button" className="mt-2 bg-zinc-950 px-7 py-4 font-semibold text-white transition hover:bg-red-700">
            Talep Gönder
          </button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-zinc-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <LogoBlock inverse />
          <p className="text-sm text-zinc-400">&copy; {new Date().getFullYear()} {company.name}. Tüm hakları saklıdır.</p>
        </div>
        <LegalLinks inverse />
      </div>
    </footer>
  );
}

function PanterAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ChatMode>("general");
  const [leadData, setLeadData] = useState<LeadPayload>({});
  const [pendingFiles, setPendingFiles] = useState<ChatAttachment[]>([]);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatSessionId = useRef<string | null>(null);
  const persistedMessageCount = useRef(1);
  const chatPersistenceQueue = useRef<Promise<void>>(Promise.resolve());
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: initialPanterMessage,
    },
  ]);

  useEffect(() => {
    const sessionId = chatSessionId.current ?? crypto.randomUUID();
    chatSessionId.current = sessionId;
    const pendingMessages = messages.slice(persistedMessageCount.current);
    persistedMessageCount.current = messages.length;
    if (!pendingMessages.length) return;

    chatPersistenceQueue.current = chatPersistenceQueue.current
      .then(() => saveChatMessages(sessionId, pendingMessages))
      .catch((error: unknown) => {
        console.warn("Panter conversation history could not be saved.", error);
      });
  }, [messages]);

  const attachSelectedFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setFileError("");
    try {
      const next = await filesToAttachments(fileList);
      setPendingFiles((current) => [...current, ...next]);
    } catch (error) {
      setFileError(error instanceof Error ? error.message : "Dosya eklenemedi.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removePendingFile = (id: string) => {
    setPendingFiles((current) => current.filter((file) => file.id !== id));
  };

  const sendMessage = async () => {
    const question = input.trim();
    const outgoingFiles = pendingFiles;
    if (!question && !outgoingFiles.length) return;

    const displayText = question || (outgoingFiles.length ? `Dosya eklendi: ${outgoingFiles.map((file) => file.file_name).join(", ")}` : "");
    const normalized = normalizeText(question || displayText);
    const userMessage: ChatMessage = {
      role: "user",
      text: displayText,
      attachments: outgoingFiles.length ? outgoingFiles : undefined,
    };

    const finishTurn = () => {
      setInput("");
      setPendingFiles([]);
      setFileError("");
    };

    if (mode === "quotation") {
      const activeField = getMissingField(quotationFields, leadData);
      let nextData = mergeLeadData(leadData, question || displayText, "quotation", activeField);
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(quotationFields, nextData);

      if (missingField) {
        setLeadData(nextData);
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `Anladım. Şu ana kadar aldığım bilgiler: ${formatLeadSummary("", quotationFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`,
          },
        ]);
      } else {
        const savedToBackend = await saveAdminRequest("quotation", nextData);
        setMode("general");
        setLeadData({});
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `${formatLeadSummary("Teklif talebiniz oluşturuldu:", quotationFields, nextData)}\n\n${adminSaveMessage(savedToBackend)}`,
            attachments: nextData.attachments,
          },
        ]);
      }
      finishTurn();
      return;
    }

    if (mode === "recruitment") {
      const activeField = getMissingField(recruitmentFields, leadData);
      let nextData = mergeLeadData(leadData, question || displayText, "recruitment", activeField);
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(recruitmentFields, nextData);

      if (missingField) {
        setLeadData(nextData);
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `Teşekkürler. Verdiğiniz bilgileri not ettim. Eksik olan bilgi: ${missingField.prompt}`,
            attachments: outgoingFiles.length ? outgoingFiles : undefined,
          },
        ]);
      } else {
        const savedToBackend = await saveAdminRequest("recruitment", nextData);
        setMode("general");
        setLeadData({});
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `${formatLeadSummary("Başvuru ön bilginiz alındı:", recruitmentFields, nextData)}\n\n${adminSaveMessage(savedToBackend)}${nextData.attachments?.length ? " CV / dosya ekleriniz talebe kaydedildi; aşağıdaki İndir ile tekrar indirebilirsiniz." : ""}`,
            attachments: nextData.attachments,
          },
        ]);
      }
      finishTurn();
      return;
    }

    if (mode === "inspection") {
      const activeField = getMissingField(inspectionFields, leadData);
      let nextData = mergeLeadData(leadData, question || displayText, "inspection", activeField);
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(inspectionFields, nextData);

      if (missingField) {
        setLeadData(nextData);
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `Anladım. İnceleme talebi için paylaştığınız bilgileri not ettim.\n\n${formatLeadSummary("", inspectionFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`,
          },
        ]);
      } else {
        const inspectionRequest = {
          ...nextData,
          status: inspectionStatuses[0],
          inspectionType: nextData.reason || "Güvenlik proje incelemesi",
        };
        const savedToBackend = await saveAdminRequest("inspection", inspectionRequest);
        setMode("general");
        setLeadData({});
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `${formatLeadSummary("İnceleme randevu talebiniz oluşturuldu:", inspectionFields, inspectionRequest)}\nDurum: ${inspectionRequest.status}\n\n${adminSaveMessage(savedToBackend)}`,
            attachments: inspectionRequest.attachments,
          },
        ]);
      }
      finishTurn();
      return;
    }

    if (mode === "operationEvent") {
      const activeField = getMissingField(operationEventFields, leadData);
      let nextData = mergeLeadData(leadData, question || displayText, "operationEvent", activeField);
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(operationEventFields, nextData);

      if (missingField) {
        setLeadData(nextData);
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `Operasyon takvimi için bilgileri not ettim.\n\n${formatLeadSummary("", operationEventFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`,
          },
        ]);
      } else {
        const savedToBackend = await saveOperationEvent(nextData);
        setMode("general");
        setLeadData({});
        setMessages((current) => [
          ...current,
          userMessage,
          {
            role: "assistant",
            text: `${formatLeadSummary("Operasyon takvimi etkinliği oluşturuldu:", operationEventFields, nextData)}\n\n${savedToBackend ? "Etkinlik operasyon takvimine eklendi ve yöneticilerin panelinde görünecek." : "Backend şu anda erişilemediği için etkinlik geçici olarak tarayıcıda saklandı."}`,
            attachments: nextData.attachments,
          },
        ]);
      }
      finishTurn();
      return;
    }

    if (["inceleme", "denetim", "audit", "risk", "zayif", "zayıf", "proje kontrol", "proje inceleme", "keşif", "kesif"].some((word) => normalized.includes(normalizeText(word)))) {
      let nextData = mergeLeadData({}, question || displayText, "inspection");
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(inspectionFields, nextData);
      const inspectionRequest = { ...nextData, status: inspectionStatuses[0], inspectionType: nextData.reason || "Güvenlik proje incelemesi" };
      const savedToBackend = missingField ? false : await saveAdminRequest("inspection", inspectionRequest);
      setMode("inspection");
      setLeadData(nextData);
      setMessages((current) => [
        ...current,
        userMessage,
        {
          role: "assistant",
          text: missingField
            ? `Güvenlik proje incelemesi için yardımcı olurum. Mesajınızdan anladıklarımı not ettim.\n\n${formatLeadSummary("", inspectionFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`
            : `${formatLeadSummary("İnceleme randevu talebiniz oluşturuldu:", inspectionFields, inspectionRequest)}\nDurum: ${inspectionStatuses[0]}\n\n${adminSaveMessage(savedToBackend)}`,
          attachments: nextData.attachments,
        },
      ]);
      if (!missingField) {
        setMode("general");
        setLeadData({});
      }
      finishTurn();
      return;
    }

    if (["toplanti", "toplantı", "meeting", "egitim", "eğitim", "training", "saha kesfi", "saha keşfi", "site survey", "ic toplanti", "iç toplantı", "bakim", "bakım", "maintenance", "hatirlatma", "hatırlatma"].some((word) => normalized.includes(normalizeText(word)))) {
      let nextData = mergeLeadData({}, question || displayText, "operationEvent");
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(operationEventFields, nextData);
      const savedToBackend = missingField ? false : await saveOperationEvent(nextData);
      setMode("operationEvent");
      setLeadData(nextData);
      setMessages((current) => [
        ...current,
        userMessage,
        {
          role: "assistant",
          text: missingField
            ? `Bu talebi operasyon takvimine ekleyebilirim. Mesajınızdan anladıklarımı not ettim.\n\n${formatLeadSummary("", operationEventFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`
            : `${formatLeadSummary("Operasyon takvimi etkinliği oluşturuldu:", operationEventFields, nextData)}\n\n${savedToBackend ? "Etkinlik operasyon takvimine eklendi ve yöneticilere bildirilecek." : "Backend şu anda erişilemediği için etkinlik geçici olarak tarayıcıda saklandı."}`,
          attachments: nextData.attachments,
        },
      ]);
      if (!missingField) {
        setMode("general");
        setLeadData({});
      }
      finishTurn();
      return;
    }

    if (["teklif", "fiyat", "ucret", "ücret", "maliyet"].some((word) => normalized.includes(word))) {
      let nextData = mergeLeadData({}, question || displayText, "quotation");
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(quotationFields, nextData);
      const savedToBackend = missingField ? false : await saveAdminRequest("quotation", nextData);
      setMode("quotation");
      setLeadData(nextData);
      setMessages((current) => [
        ...current,
        userMessage,
        {
          role: "assistant",
          text: missingField
            ? `Teklif talebi için yardımcı olurum. Mesajınızdan anladıklarımı not ettim.\n\n${formatLeadSummary("", quotationFields, nextData).trim()}\n\nEksik olan bilgi: ${missingField.prompt}`
            : `${formatLeadSummary("Teklif talebiniz oluşturuldu:", quotationFields, nextData)}\n\n${adminSaveMessage(savedToBackend)}`,
          attachments: nextData.attachments,
        },
      ]);
      if (!missingField) {
        setMode("general");
        setLeadData({});
      }
      finishTurn();
      return;
    }

    if (["basvuru", "başvuru", "kariyer", "cv", "is", "iş"].some((word) => normalized.includes(word))) {
      let nextData = mergeLeadData({}, question || displayText, "recruitment");
      if (outgoingFiles.length) nextData = withChatAttachments(nextData, outgoingFiles);
      const missingField = getMissingField(recruitmentFields, nextData);
      const savedToBackend = missingField ? false : await saveAdminRequest("recruitment", nextData);
      setMode("recruitment");
      setLeadData(nextData);
      setMessages((current) => [
        ...current,
        userMessage,
        {
          role: "assistant",
          text: missingField
            ? `Başvuru için yardımcı olurum. Paylaştığınız bilgileri not ettim. Eksik olan bilgi: ${missingField.prompt}`
            : `${formatLeadSummary("Başvuru ön bilginiz alındı:", recruitmentFields, nextData)}\n\n${adminSaveMessage(savedToBackend)}${nextData.attachments?.length ? " CV / dosya ekleriniz talebe kaydedildi." : ""}`,
          attachments: nextData.attachments,
        },
      ]);
      if (!missingField) {
        setMode("general");
        setLeadData({});
      }
      finishTurn();
      return;
    }

    if (outgoingFiles.length && !question) {
      setMessages((current) => [
        ...current,
        userMessage,
        {
          role: "assistant",
          text: "Dosyanızı aldım. Fotoğraf, PDF veya DOCX eklerini buradan indirebilirsiniz. Başvuru için 'CV' veya 'iş başvurusu', teklif için 'teklif' yazabilirsiniz.",
          attachments: outgoingFiles,
        },
      ]);
      finishTurn();
      return;
    }

    setMessages((current) => [
      ...current,
      userMessage,
      {
        role: "assistant",
        text: getPanterResponse(question || displayText),
        attachments: outgoingFiles.length ? outgoingFiles : undefined,
      },
    ]);
    finishTurn();
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative w-[22rem] max-w-full rounded-3xl border border-cyan-200/70 bg-white p-4 shadow-2xl shadow-cyan-950/20"
          >
            <div className="absolute -bottom-3 right-16 h-6 w-6 rotate-45 border-b border-r border-cyan-200/70 bg-white" />
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-3">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wide text-zinc-950">Panter AI</p>
                <p className="text-xs text-zinc-500">Dosya, fotoğraf, PDF ve DOCX ekleyebilirsiniz</p>
              </div>
              <button
                type="button"
                aria-label="Sohbeti kapat"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap ${message.role === "user" ? "bg-red-600 text-white" : "bg-zinc-100 text-zinc-800"}`}>
                    {message.text}
                    {message.attachments?.length ? (
                      <ChatAttachmentList attachments={message.attachments} tone={message.role === "user" ? "dark" : "light"} />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            {pendingFiles.length > 0 && (
              <div className="mt-3 space-y-2 rounded-2xl border border-cyan-100 bg-cyan-50/60 p-3">
                {pendingFiles.map((file) => (
                  <div key={file.id} className="flex items-center gap-2">
                    {isImageAttachment(file) ? <ImageIcon className="h-4 w-4 text-red-600" /> : <FileText className="h-4 w-4 text-red-600" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-zinc-900">{file.file_name}</p>
                      <p className="text-[11px] text-zinc-500">{formatFileSize(file.size)}</p>
                    </div>
                    <button type="button" onClick={() => downloadAttachment(file)} className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700" aria-label={`${file.file_name} indir`}>
                      İndir
                    </button>
                    <button type="button" onClick={() => removePendingFile(file.id)} className="rounded-full p-1 text-zinc-500 hover:bg-white" aria-label={`${file.file_name} kaldır`}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {fileError ? <p className="mt-2 text-xs text-red-600">{fileError}</p> : null}

            <p className="mt-3 text-[11px] leading-5 text-zinc-500">
              Sohbet ve gönderdiğiniz başvuru bilgileri işlenebilir. Lütfen hassas kişisel veya güvenlik bilgileri paylaşmayın.{" "}
              <Link href="/kvkk-aydinlatma-metni" className="font-semibold text-red-700 underline underline-offset-2">
                KVKK aydınlatma metni
              </Link>
              {" · "}
              <Link href="/is-basvurusu-aydinlatma-metni" className="font-semibold text-red-700 underline underline-offset-2">
                İş başvurusu aydınlatması
              </Link>
            </p>

            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                multiple
                className="hidden"
                onChange={(event) => void attachSelectedFiles(event.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-full border border-zinc-200 p-3 text-zinc-700 transition hover:border-red-600 hover:text-red-700"
                aria-label="Dosya, fotoğraf, PDF veya DOCX ekle"
                title="Dosya / fotoğraf / PDF / DOCX"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Sorunuzu yazın veya dosya ekleyin..."
                className="min-w-0 flex-1 rounded-full border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-red-600"
              />
              <button type="submit" className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700">
                Gönder
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label="Panter yapay zeka asistanını aç"
        onClick={() => setOpen((value) => !value)}
        initial={false}
        animate={open ? { y: [0, -6, 0] } : { y: 0 }}
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.55 }}
        className="group flex items-center gap-3 rounded-3xl border border-cyan-300/60 bg-zinc-950 p-2 pr-5 text-left text-white shadow-2xl shadow-cyan-950/30 transition hover:border-cyan-200"
      >
        <span className="relative h-24 w-32 overflow-hidden rounded-2xl bg-zinc-900 ring-2 ring-cyan-300/70">
          <Image src="/panter-ai-assistant.png" alt="Panter yapay zeka asistanı" fill sizes="128px" className="object-cover object-center transition group-hover:scale-105" />
          {open && (
            <span className="absolute right-2 top-2 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex h-4 w-4 rounded-full bg-cyan-300" />
            </span>
          )}
        </span>
        <span className="hidden sm:block">
          <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Yapay Zeka</span>
          <span className="block text-sm font-bold">Panter&apos;e Sor</span>
        </span>
      </motion.button>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="overflow-hidden">
      <Navbar />
      <Hero />
      <IntroStats />
      <WhyPanter />
      <Services />
      <Contact />
      <Footer />
      <PanterAssistant />
    </main>
  );
}
