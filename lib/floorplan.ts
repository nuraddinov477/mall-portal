import { readFile } from "node:fs/promises";
import { cacheLife } from "next/cache";
import path from "node:path";

export type Shape = { id: string; x: number; y: number; width: number; height: number };

export type FloorPlan = {
  viewBox: string;
  // The drawing (walls, corridor, landmarks) without ids, ready to inline.
  // Our own file from public/maps, not user input.
  markup: string;
  // One rectangle per shop place, in the file's order.
  shapes: Shape[];
};

const SHOP_RECT = /<rect id="([a-z0-9-]+)" class="shop" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g;

export function parseFloorPlan(svg: string): FloorPlan {
  const open = svg.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>/);
  if (!open) throw new Error("Floor plan SVG has no viewBox");
  const inner = svg.slice(svg.indexOf(open[0]) + open[0].length, svg.lastIndexOf("</svg>"));
  return {
    viewBox: open[1],
    // Both floors can be on one page, so ids from the files would repeat.
    markup: inner.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+id="[^"]*"/g, ""),
    shapes: [...svg.matchAll(SHOP_RECT)].map((m) => ({
      id: m[1],
      x: Number(m[2]),
      y: Number(m[3]),
      width: Number(m[4]),
      height: Number(m[5]),
    })),
  };
}

// svgPath is floors.svg_path, e.g. "/maps/floor-1.svg" (the database only allows that form).
// public/maps is added to the server bundle in next.config.ts, so this also
// works when a page is rebuilt on the server after deploy.
// Cached for good: a floor plan only changes with a new deploy.
export async function loadFloorPlan(svgPath: string): Promise<FloorPlan> {
  "use cache";
  cacheLife("max");
  if (!/^\/maps\/[a-z0-9-]+\.svg$/.test(svgPath)) throw new Error(`Bad floor plan path: ${svgPath}`);
  const file = path.join(process.cwd(), "public", svgPath);
  return parseFloorPlan(await readFile(file, "utf8"));
}

export const LABEL_FONT = 12;

// Up to two lines that fit the shape; a rough width per letter is enough here.
export function wrapLabel(name: string, width: number): string[] {
  const max = Math.max(3, Math.floor((width - 8) / (LABEL_FONT * 0.6)));
  if (name.length <= max) return [name];
  const words = name.split(" ");
  const lines = [""];
  for (const word of words) {
    const line = lines[lines.length - 1];
    if (!line || `${line} ${word}`.length <= max) lines[lines.length - 1] = line ? `${line} ${word}` : word;
    else lines.push(word);
  }
  const fitted = lines.slice(0, 2).map((l) => (l.length > max ? `${l.slice(0, max - 1)}…` : l));
  if (lines.length > 2) fitted[1] = `${fitted[1].slice(0, max - 1)}…`;
  return fitted;
}
