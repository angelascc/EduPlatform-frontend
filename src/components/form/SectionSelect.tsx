import { input } from "@/styles/formStyles";
import type { SectionItem } from "@/lib/curriculum";

export function SectionSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: SectionItem[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block min-w-0 text-sm font-semibold">
      {label}
      <select
        className={input}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.title}
          </option>
        ))}
      </select>
    </label>
  );
}
