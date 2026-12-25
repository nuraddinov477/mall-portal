import type { FloorPlan, Shape } from "@/lib/floorplan";

export type Route = { d: string; x: number; y: number; length: number };

const EDGE = 10; // how far from the corridor's side people walk: past WC, escalator and lift
const BEND = 8;

// The way from the entrance (or the escalator) to the door of a shop, along the corridor of
// the real plan. x, y: the shop's door. Null when the plan has no corridor or start.
export function routeTo(shape: Shape, { corridor, start }: Pick<FloorPlan, "corridor" | "start">): Route | null {
  if (!corridor || !start) return null;
  const x = shape.x + shape.width / 2;
  const above = shape.y < corridor.y;
  const y = above ? shape.y + shape.height : shape.y;
  const lane = above ? corridor.y + EDGE : corridor.y + corridor.height - EDGE;
  // From the entrance people come in through the wall; from the escalator, off the nearer end.
  const from = start.kind === "entrance" ? start.bottom : above ? start.top : start.bottom;
  const length = Math.abs(from - lane) + Math.abs(x - start.x) + Math.abs(lane - y);
  const side = Math.sign(x - start.x);
  const bend = Math.min(BEND, Math.abs(x - start.x) / 2, Math.abs(from - lane), Math.abs(lane - y));
  if (bend < 1) return { d: `M${start.x} ${from}V${lane}H${x}V${y}`, x, y, length };
  const inward = Math.sign(lane - from) * bend;
  const outward = Math.sign(y - lane) * bend;
  return {
    d: `M${start.x} ${from}V${lane - inward}Q${start.x} ${lane} ${start.x + side * bend} ${lane}H${x - side * bend}Q${x} ${lane} ${x} ${lane + outward}V${y}`,
    x, y, length,
  };
}
