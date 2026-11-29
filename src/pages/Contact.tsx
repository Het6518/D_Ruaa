
import { ArrowUpRight, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import type { FormEvent } from "react";
import { Reveal } from "../components/Reveal";
import { businessConfig } from "../data/config";
import { createWhatsAppUrl } from "../utils/whatsapp";
import { usePageMeta } from "../utils/usePageMeta";

const channels = [
  { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${businessConfig.whatsappNumber}` },
  { icon: Phone, label: "Call", value: businessConfig.phone, href: `tel:${businessConfig.phone.replace(/\s/g, "")}` },
  { icon: Mail, label: "Email", value: businessConfig.email, href: `mailto:${businessConfig.email}` },
  { icon: Instagram, label: "Instagram", value: "@fragrancesbyd_ruaa", href: businessConfig.instagramUrl },
];

export function Contact() {
  usePageMeta("Contact | Fragrances by D'Ruaa", "Contact Fragrances by D'Ruaa for product, bulk and gifting enquiries.");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = [
      "Hi, I would like to enquire about Fragrances by D'Ruaa.",
      "",
      `Name: ${form.get("name")}`,
      `Phone/WhatsApp: ${form.get("phone")}`,
      `Email: ${form.get("email")}`,
      `Product of interest: ${form.get("product")}`,
      `Message: ${form.get("message")}`,
    ].join("\n");
    window.open(createWhatsAppUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <main id="main-content" tabIndex={-1} className="grain bg-cream/50">
      <div className="container-px editorial-shell section-y relative z-10 grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <p className="eyebrow rise">Contact D'Ruaa</p>
          <h1 className="editorial-title rise mt-5">Let's talk <em className="text-clay">fragrance.</em></h1>
          <p className="rise mt-6 max-w-md leading-8 text-muted">
            Looking for a particular scent or planning a gift? Tell us about the space, occasion or blend you have in mind.
          </p>
          <ul className="mt-8 border-t border-border">
            {channels.map(({ icon: Icon, label, value, href }, i) => (
              <Reveal as="li" key={label} delay={i * 65}>
                <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-4 hover:text-clay">
                  <span className="icon-ring bg-ivory text-clay" aria-hidden="true"><Icon size={18} /></span>
                  <span>
                    <span className="block font-display text-2xl font-semibold leading-none">{label}</span>
                    <span className="mt-1 block break-words text-sm text-muted">{value}</span>
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={100}>
          <form onSubmit={submit} className="panel bg-ivory p-5 sm:p-9">
            <h2 className="font-display text-4xl font-medium sm:text-5xl">Send an enquiry</h2>
            <p className="mt-3 text-sm leading-6 text-muted">Your details will be added to a WhatsApp message for you to review and send.</p>
            <div className="mt-7 grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <label className="field-label">Name <span className="text-clay">*</span>
                <input name="name" autoComplete="name" required className="field" />
              </label>
              <label className="field-label">Phone / WhatsApp <span className="text-clay">*</span>
                <input name="phone" type="tel" autoComplete="tel" required className="field" />
              </label>
              <label className="field-label">Email
                <input name="email" type="email" autoComplete="email" className="field" />
              </label>
              <label className="field-label">Product of interest
                <input name="product" className="field" />
              </label>
              <label className="field-label sm:col-span-2">Message <span className="text-clay">*</span>
                <textarea name="message" rows={5} required className="field resize-y" />
              </label>
            </div>
            <button className="btn-dark mt-7 w-full sm:w-auto" type="submit">
              Continue to WhatsApp <ArrowUpRight size={16} />
            </button>
          </form>
        </Reveal>
      </div>
    </main>
  );
}
