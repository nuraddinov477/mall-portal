// The small part of the Supabase client our code uses, on the test database (PGlite). It turns
// the same calls into SQL, so a test runs the real query with its real conditions.
import type { PGlite, Transaction } from "@electric-sql/pglite";

type Run = <T>(fn: (tx: Transaction) => Promise<T>) => Promise<T>;

// "status.eq.pending,and(status.eq.approved,ends_on.gte.2026-12-26)" -> SQL
function condition(text: string, join = " or "): string {
  const parts: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i <= text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") depth--;
    else if (i === text.length || (text[i] === "," && depth === 0)) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  return `(${parts.map((part) => {
    const group = /^and\((.*)\)$/.exec(part);
    if (group) return condition(group[1], " and ");
    const [, column, not, op, value] = /^(\w+)\.(not\.)?(eq|gte|lt|is)\.(.+)$/.exec(part)!;
    const sql = op === "is" ? `${column} is ${value}` : `${column} ${{ eq: "=", gte: ">=", lt: "<" }[op as "eq"]} '${value}'`;
    return not ? `not (${sql})` : sql;
  }).join(join)})`;
}

// "ends_on, tenants(telegram_id)" -> the columns, and the row it points to as JSON
const columns = (text: string, table: string) => text.replace(/(\w+)\((\w+)\)/g, (_, other, column) =>
  `(select jsonb_build_object('${column}', o.${column}) from public.${other} o where o.id = ${table}.${other.slice(0, -1)}_id) as ${other}`)
  .replace(/(^|, )(\w+_on)(?=,|$)/g, "$1$2::text");

export function fakeSupabase(db: PGlite, as?: Run) {
  const run: Run = as ?? ((fn) => db.transaction(fn) as never);
  return {
    from(table: string) {
      const where: string[] = [], values: unknown[] = [];
      let set = "", tail = "", picked = "*";
      const add = (value: unknown) => `$${values.push(value)}`;
      const query = {
        select(text = "*") { picked = text; return query; },
        update(change: Record<string, unknown>) { set = Object.entries(change).map(([key, value]) => `${key} = ${add(value)}`).join(", "); return query; },
        eq(column: string, value: unknown) { where.push(`${column} = ${add(value)}`); return query; },
        in(column: string, list: unknown[]) { where.push(`${column} = any(${add(list)})`); return query; },
        or(text: string) { where.push(condition(text)); return query; },
        order(column: string, { ascending = true } = {}) { tail += ` order by ${column} ${ascending ? "asc" : "desc"}`; return query; },
        limit(n: number) { tail += ` limit ${n}`; return query; },
        returns() { return query; },
        async maybeSingle() { const { data, error } = await query.run(); return { data: data?.[0] ?? null, error }; },
        async run(): Promise<{ data: Record<string, unknown>[] | null; error: unknown }> {
          const filter = where.length ? ` where ${where.join(" and ")}` : "";
          const list = columns(picked, table);
          const sql = set ? `update public.${table} set ${set}${filter} returning ${list}` : `select ${list} from public.${table}${filter}${tail}`;
          try {
            return { data: (await run((tx) => tx.query<Record<string, unknown>>(sql, values))).rows, error: null };
          } catch (error) {
            return { data: null, error };
          }
        },
        then<T>(done: (result: { data: Record<string, unknown>[] | null; error: unknown }) => T, fail?: (e: unknown) => T) { return query.run().then(done, fail); },
      };
      return query;
    },
  };
}
