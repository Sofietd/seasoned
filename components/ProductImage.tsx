import { Garment } from "@/components/Garment";
import { getCategory } from "@/lib/feeds/categories";
import type { ProductGroup } from "@/lib/catalog";

const METAL_HEX = { goud: "#D4A43A", zilver: "#C7CBD1", roségoud: "#D8A39A" };

/** Productfoto uit de feed, of een getekend kledingstuk in de productkleur zolang er geen foto is. */
export function ProductImage({ g }: { g: ProductGroup }) {
  if (g.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={g.image_url} alt="" loading="lazy" />;
  }
  const color = g.metal ? METAL_HEX[g.metal] : g.hex ?? "#c9c4bd";
  return <Garment kind={getCategory(g.category)?.garment ?? "tee"} color={color} />;
}
