import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, text, align = "left", light = false }: { eyebrow?: string; title: ReactNode; text?: string; align?: "left" | "center"; light?: boolean }) {
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className={`eyebrow ${light ? "text-linen" : ""}`}>{eyebrow}</p>}
      <h2 className={`mt-5 font-display text-[2.75rem] font-medium leading-[1.02] tracking-[-0.01em] sm:text-6xl ${light ? "text-ivory" : ""}`}>{title}</h2>
      {text && <p className={`mt-6 text-base leading-8 ${light ? "text-linen/80" : "text-muted"} ${align === "center" ? "mx-auto max-w-xl" : ""}`}>{text}</p>}
    </Reveal>
  );
}
