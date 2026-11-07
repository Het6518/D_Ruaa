import { Minus, Plus } from "lucide-react";

export function QuantityStepper({ value, onChange, min = 1, size = "md" }: { value: number; onChange: (value: number) => void; min?: number; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-9 w-9" : "h-12 w-12";
  return (
    <div className="inline-flex items-center border border-border bg-white/60">
      <button type="button" className={`${box} flex items-center justify-center transition hover:text-clay disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus size={14} />
      </button>
      <input
        type="number"
        min={min}
        value={value}
        onChange={(event) => onChange(Math.max(min, Number(event.target.value) || min))}
        className={`${size === "sm" ? "w-10" : "w-14"} border-x border-border bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none`}
        aria-label="Quantity"
      />
      <button type="button" className={`${box} flex items-center justify-center transition hover:text-clay`} onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        <Plus size={14} />
      </button>
    </div>
  );
}
