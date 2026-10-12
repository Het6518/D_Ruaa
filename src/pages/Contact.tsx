import { ArrowUpRight, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { FormEvent, useState } from "react";
import { Reveal } from "../components/Reveal";
import { businessConfig } from "../data/config";
import { createWhatsAppUrl } from "../utils/whatsapp";
import { usePageMeta } from "../utils/usePageMeta";

export function Contact() {
  usePageMeta("Contact | Fragrances by D'Ruaa", "Contact Fragrances by D'Ruaa for product enquiries.");
  const [form, setForm] = useState({ name: "", phone: "", email: "", product: "", message: "" });
  const submit = (event: FormEvent) => { event.preventDefault(); const message = `Hi, I would like to enquire about Fragrances by D'Ruaa.\n\nName: ${form.name}\nPhone/WhatsApp: ${form.phone}\nEmail: ${form.email}\nProduct of interest: ${form.product}\nMessage: ${form.message}`; window.open(createWhatsAppUrl(message), "_blank", "noopener,noreferrer"); };
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const channels = [
    { icon: MessageCircle, label: "WhatsApp", value: "Fastest reply", href: `https://wa.me/${businessConfig.whatsappNumber}` },
    { icon: Phone, label: "Call", value: businessConfig.phone, href: `tel:${businessConfig.phone.replace(/\s/g, "")}` },
    { icon: Mail, label: "Email", value: businessConfig.email, href: `mailto:${businessConfig.email}` },
    { icon: Instagram, label: "Instagram", value: "@fragrancesbyd_ruaa", href: businessConfig.instagramUrl },
  ];

  return (
    <main className="grain relative overflow-hidden">
      <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-linen/70 blur-3xl" />
      <div className="container-px relative z-10 mx-auto max-w-[88rem] pb-24 pt-14 lg:pb-32 lg:pt-20">
        <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div>
            <p className="eyebrow rise">Contact</p>
            <h1 className="rise mt-7 font-display text-6xl font-medium leading-[0.92] tracking-[-0.02em] sm:text-8xl" style={{ animationDelay: "120ms" }}>
              Let's talk <em className="font-normal text-clay">fragrance.</em>
            </h1>
            <p className="rise mt-8 max-w-md text-[17px] leading-8 text-muted" style={{ animationDelay: "240ms" }}>
              Looking for a particular scent, planning a gift hamper, or need help choosing? We'd love to hear from you.
            </p>

            <div className="mt-12 grid gap-3 sm:grid-cols-2">
              {channels.map(({ icon: Icon, label, value, href }, i) => (
                <Reveal key={label} delay={i * 80}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex h-full items-start justify-between gap-4 rounded-3xl border border-border bg-ivory/70 p-5 transition-all duration-500 hover:-translate-y-1 hover:border-clay hover:shadow-soft">
                    <div className="min-w-0">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-clay transition-colors duration-500 group-hover:bg-clay group-hover:text-ivory"><Icon size={18} /></span>
                      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">{label}</p>
                      <p className="mt-1 break-all text-sm font-medium text-charcoal">{value}</p>
                    </div>
                    <ArrowUpRight size={16} className="shrink-0 text-muted transition-all duration-500 group-hover:rotate-45 group-hover:text-clay" />
                  </a>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={150}>
            <form onSubmit={submit} className="relative rounded-[2.5rem] bg-ivory p-7 shadow-[0_40px_80px_-40px_rgba(58,47,40,0.35)] ring-1 ring-border sm:p-12">
              <p className="font-display text-sm italic text-clay">Enquiry form</p>
              <h2 className="mt-2 font-display text-4xl font-medium">Send us a note</h2>
              <div className="mt-8 grid gap-2 sm:grid-cols-2 sm:gap-8">
                <input required placeholder="Your name *" value={form.name} onChange={(e) => update("name", e.target.value)} className="field" />
                <input required placeholder="Phone / WhatsApp *" value={form.phone} onChange={(e) => update("phone", e.target.value)} className="field" />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 sm:gap-8">
                <input type="email" placeholder="Email" value={form.email} onChange={(e) => update("email", e.target.value)} className="field" />
                <input placeholder="Product of interest" value={form.product} onChange={(e) => update("product", e.target.value)} className="field" />
              </div>
              <textarea required placeholder="Tell us what you're looking for *" rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} className="field mt-2 resize-none" />
              <button className="btn-dark group mt-10 w-full" type="submit">
                Create WhatsApp Enquiry <ArrowUpRight size={15} className="transition-transform duration-500 group-hover:rotate-45" />
              </button>
              <p className="mt-5 text-center text-xs leading-6 text-muted">This form opens a WhatsApp message on your device. It does not store submissions.</p>
            </form>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
