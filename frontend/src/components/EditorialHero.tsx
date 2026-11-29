import type { ReactNode } from "react";

type Props = {
  label: string;
  title: ReactNode;
  description: string;
  image: { src: string; alt: string };
  breadcrumb?: ReactNode;
  children?: ReactNode;
};

export function EditorialHero({ label, title, description, image, breadcrumb, children }: Props) {
  return (
    <section className="grain overflow-hidden border-b border-border bg-cream/60">
      <div className="container-px editorial-shell relative z-10 grid items-center gap-9 py-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-12 lg:py-16">
        <div>
          {breadcrumb && <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">{breadcrumb}</nav>}
          <p className="eyebrow rise">{label}</p>
          <h1 className="editorial-title rise mt-5">{title}</h1>
          <p className="rise mt-6 max-w-lg leading-8 text-muted">{description}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
        <div className="photo-frame unveil mx-auto w-full max-w-[26rem] md:mr-0">
          <img src={image.src} alt={image.alt} className="aspect-[4/3] w-full object-cover md:aspect-[5/4]" />
        </div>
      </div>
    </section>
  );
}
