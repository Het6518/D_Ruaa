import { Minus, Plus } from "lucide-react";
import { MAX_LINE_QUANTITY } from "../utils/pricing";

export function QuantityStepper({ value, onChange, min = 1, size = "md" }: { value: number; onChange: (value: number) => void; min?: number; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-9 w-9" : "h-12 w-12";
  return (
    <div className="inline-flex items-center self-start rounded-full border border-border bg-ivory">
      <button type="button" className={`${box} flex items-center justify-center transition hover:text-clay disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus size={14} />
      </button>
      <input
        type="number"
        min={min}
        max={MAX_LINE_QUANTITY}
        value={value}
        onChange={(event) => onChange(Math.min(MAX_LINE_QUANTITY, Math.max(min, Math.trunc(Number(event.target.value)) || min)))}
        className={`${size === "sm" ? "w-10" : "w-14"} border-x border-border bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none`}
        aria-label="Quantity"
      />
      <button type="button" className={`${box} flex items-center justify-center transition hover:text-clay`} onClick={() => onChange(value + 1)} disabled={value >= MAX_LINE_QUANTITY} aria-label="Increase quantity">
        <Plus size={14} />
      </button>
    </div>
  );
}
