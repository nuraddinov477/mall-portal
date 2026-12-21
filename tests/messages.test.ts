// Every text exists in both languages: a key missing in one file would show
// the raw key (e.g. "Admin.save") to Russian or Uzbek readers.
import { describe, expect, it } from "vitest";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";

function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key));
}

describe("messages", () => {
  it("uz and ru have the same keys", () => {
    expect(keys(ru).sort()).toEqual(keys(uz).sort());
  });

  it("no text is empty", () => {
    for (const [name, messages] of Object.entries({ uz, ru })) {
      const empty = keys(messages).filter((path) => {
        const text = path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], messages);
        return typeof text === "string" && text.trim() === "";
      });
      expect(empty, name).toEqual([]);
    }
  });
});
