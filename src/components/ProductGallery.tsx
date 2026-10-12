import { useEffect, useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(images[0]);

  useEffect(() => {
    setActive(images[0]);
  }, [images, name]);

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto lg:w-24 lg:flex-col">
          {images.map((image, index) => (
            <button
              key={image}
              onClick={() => setActive(image)}
              className={`w-20 shrink-0 overflow-hidden rounded-t-full border-2 p-0.5 transition-all duration-500 lg:w-full ${active === image ? "border-clay" : "border-transparent opacity-60 hover:opacity-100"}`}
              aria-label={`Show ${name} image ${index + 1}`}
            >
              <img src={image} alt={`${name} thumbnail ${index + 1}`} className="aspect-[3/4] w-full rounded-t-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="arch-sm relative flex-1 overflow-hidden bg-cream">
        <img key={active} src={active} alt={`${name} product view`} className="unveil aspect-[4/5] w-full object-cover" />
      </div>
    </div>
  );
}
