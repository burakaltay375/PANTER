import type { Metadata } from "next";
import ServiceDetailPage from "@/components/ServiceDetailPage";
import { serviceDetails } from "@/content/serviceDetails";

const service = serviceDetails[0];

export const metadata: Metadata = {
  title: service.metaTitle,
  description: service.metaDescription,
};

export default function Page() {
  return <ServiceDetailPage service={service} />;
}
