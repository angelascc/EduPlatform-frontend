const day = 86_400_000;
const iso = (date: number) => new Date(date).toISOString().slice(0, 10);

export function salesWindow(days: number, now = new Date()) {
  const end = Date.parse(iso(now.getTime()));
  const start = end - (2 * days - 1) * day;
  return { from: iso(start), to: iso(end), start, days };
}

// The sales export contains five fixed fields and uses UTC purchase dates.
export function dailySales(csv: string, range: ReturnType<typeof salesWindow>) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "purchase_id,created_at,status,currency,total")
    throw new Error("Invalid sales header");
  const series = new Map<string, number[]>();
  for (const line of lines) {
    const match = /^"\d+","([^"]+)","PAID","([A-Z]{3})","(\d+\.\d{2})"$/.exec(
      line,
    );
    if (!match) throw new Error("Invalid sales row");
    const [, timestamp, currency, amount] = match;
    const index = Math.floor((Date.parse(timestamp) - range.start) / day);
    if (!Number.isFinite(index) || index < 0 || index >= range.days * 2)
      throw new Error("Invalid sales date");
    const totals =
      series.get(currency) ?? Array<number>(range.days * 2).fill(0);
    totals[index] += Math.round(Number(amount) * 100);
    series.set(currency, totals);
  }
  return Array.from(series, ([currency, totals]) => ({
    currency,
    points: Array.from({ length: range.days }, (_, i) => ({
      date: iso(range.start + (range.days + i) * day),
      previousDate: iso(range.start + i * day),
      value: totals[range.days + i] / 100,
      previous: totals[i] / 100,
    })),
  }));
}
