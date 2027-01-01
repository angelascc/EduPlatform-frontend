export type TableQuery = {
  search: string;
  filters: Record<string, string>;
  sort: string;
  descending: boolean;
  page: number;
  limit: number;
};

export const initialTable: TableQuery = {
  search: "",
  filters: {},
  sort: "id",
  descending: true,
  page: 1,
  limit: 10,
};

export const initialUsersTable: TableQuery = {
  ...initialTable,
  sort: "createdAt",
};

type Value = string | number | Date;
export type Column<T> = {
  key: string;
  label: string;
  value: (item: T) => Value;
  filter?: boolean;
};

const collator = new Intl.Collator("es", {
  numeric: true,
  sensitivity: "base",
});
function normalize(value: Value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function tablePage<T>(
  items: T[],
  columns: Column<T>[],
  query: TableQuery,
) {
  const needle = normalize(query.search.trim());
  const filtered = items.filter(
    (item) =>
      columns.every(
        (c) =>
          !query.filters[c.key] ||
          String(c.value(item)) === query.filters[c.key],
      ) &&
      (!needle ||
        columns.some((c) => normalize(c.value(item)).includes(needle))),
  );
  const sort = columns.find((c) => c.key === query.sort);
  if (sort)
    filtered.sort((a, b) => {
      const left = sort.value(a),
        right = sort.value(b);
      const diff =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : left instanceof Date && right instanceof Date
            ? left.getTime() - right.getTime()
            : collator.compare(String(left), String(right));
      return query.descending ? -diff : diff;
    });
  const page = Math.min(
    query.page,
    Math.max(1, Math.ceil(filtered.length / query.limit)),
  );
  return {
    items: filtered.slice((page - 1) * query.limit, page * query.limit),
    total: filtered.length,
    page,
  };
}
