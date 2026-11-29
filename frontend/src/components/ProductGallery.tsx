
import { useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);

  return (
    <figure className="mx-auto w-full max-w-xl">
      <div className="photo-frame">
        <img src={images[active]} alt={`${name}, view ${active + 1}`} className="aspect-[5/6] w-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-3" aria-label="Product photos" role="group">
          {images.map((image, index) => (
            <button
              type="button"
              key={image}
              onClick={() => setActive(index)}
              className={`arch-sm w-14 overflow-hidden border p-1 transition-colors sm:w-16 ${active === index ? "border-clay" : "border-border hover:border-charcoal"}`}
              aria-label={`Show ${name} image ${index + 1}`}
              aria-pressed={active === index}
            >
              <img src={image} alt="" className="arch-sm aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
