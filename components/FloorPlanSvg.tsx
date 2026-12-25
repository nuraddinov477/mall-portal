import { Link } from "@/i18n/navigation";
import type { Floor, Shop } from "@/lib/catalog";
import { loadFloorPlan, type Shape, wrapLabel } from "@/lib/floorplan";
import { type Locale, pick } from "@/lib/format";
import "./plan.css";

function ShopShape({ shape, shop, selected }: { shape: Shape; shop?: Shop; selected: boolean }) {
  const cx = shape.x + shape.width / 2;
  const cy = shape.y + shape.height / 2;
  const box = (
    <rect
      x={shape.x}
      y={shape.y}
      width={shape.width}
      height={shape.height}
      rx={4}
      fill={selected ? "#dce9e2" : shop ? "#ffffff" : "#f4f4f5"}
      stroke={selected ? "#0b4f3c" : "#a1a1aa"}
      strokeWidth={selected ? 2.5 : 1}
    />
  );
  if (!shop) return box;
  // Room for the letters of .plan-name on a phone, which are the larger ones.
  const lines = wrapLabel(shop.name, shape.width, 8.2, 2);
  return (
    <Link href={`/shops/${shop.slug}`} aria-label={shop.name} className="group">
      {box}
      <rect
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        rx={4}
        className="fill-brand-700/0 group-hover:fill-brand-700/10"
      />
      {lines.map((line, i) => (
        <text
          key={i}
          x={cx}
          y={cy + 5 + (i - (lines.length - 1) / 2) * 17 + (selected ? 8 : 0)}
          textAnchor="middle"
          className="plan-name"
          fontWeight={600}
          fill={selected ? "#0b4f3c" : "#27272a"}
        >
          {line}
        </text>
      ))}
      {/* The "red dot" from the mall's voice message (F13). */}
      {selected && (
        <g aria-hidden>
          <circle cx={cx} cy={shape.y + 16} r={8} fill="#c8321f" stroke="#ffffff" strokeWidth={2} />
          <circle cx={cx} cy={shape.y + 16} r={2.5} fill="#ffffff" />
        </g>
      )}
    </Link>
  );
}

// One floor: the drawing from public/maps plus a clickable shape per shop (F12-F14).
export async function FloorPlanSvg({
  floor,
  shops,
  locale,
  selectedShopIds = [],
}: {
  floor: Floor;
  shops: Shop[];
  locale: Locale;
  selectedShopIds?: number[];
}) {
  const plan = await loadFloorPlan(floor.svg_path);
  const byShape = new Map(
    shops.filter((s) => s.floor_id === floor.id && s.map_shape_id).map((s) => [s.map_shape_id, s]),
  );

  return (
    <svg
      viewBox={plan.viewBox}
      role="group"
      aria-label={pick(locale, floor.name_uz, floor.name_ru)}
      className="block h-auto w-full select-none"
      fontFamily="inherit"
    >
      <g className="font-symbol" dangerouslySetInnerHTML={{ __html: plan.markup }} />
      {plan.shapes.map((shape) => {
        const shop = byShape.get(shape.id);
        return <ShopShape key={shape.id} shape={shape} shop={shop} selected={!!shop && selectedShopIds.includes(shop.id)} />;
      })}
    </svg>
  );
}
