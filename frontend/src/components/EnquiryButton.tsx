import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { Product } from "../types/product";
import { createWhatsAppUrl, productEnquiryMessage } from "../utils/whatsapp";

export function EnquiryButton({ product, label = "Enquire About This Product", variant = "primary" }: { product: Product; label?: string; variant?: "primary" | "secondary" })
{
  const Icon = variant === "primary" ? ArrowUpRight : MessageCircle;
  return (
    <a href={createWhatsAppUrl(productEnquiryMessage(product))} target="_blank" rel="noreferrer" className={`${variant === "primary" ? "btn-dark" : "btn-outline"} group w-full`}>
      {label} <Icon size={15} className="transition-transform duration-500 group-hover:rotate-12" />
    </a>
  );
}
