import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";

export function Accordion({ items }: { items: Array<{ title: string; content: ReactNode }> }) {
  const [open, setOpen] = useState(0);
  // Only one item can be open at a time; content animates open with a grid-rows transition.
  return (
    <div className="border-t border-charcoal/15">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <section key={item.title} className="border-b border-charcoal/15">
            <button className="group flex w-full items-center justify-between py-6 text-left" onClick={() => setOpen(isOpen ? -1 : index)} aria-expanded={isOpen}>
              <span className="font-display text-2xl font-medium transition-colors group-hover:text-clay">{item.title}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500 ${isOpen ? "rotate-45 border-clay bg-clay text-ivory" : "border-charcoal/20"}`}>
                <Plus size={15} />
              </span>
            </button>
            <div className={`grid transition-all duration-500 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <div className="pb-7 text-sm leading-7 text-muted">{item.content}</div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
