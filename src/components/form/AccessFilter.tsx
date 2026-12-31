export function AccessFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="mb-2 rounded-lg border border-slate-300 p-2 text-sm"
      aria-label="Tipo de acceso"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Todo tipo de acceso</option>
      <option value="purchased">Compra individual</option>
      <option value="membership">Membresía</option>
    </select>
  );
}
