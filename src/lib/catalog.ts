import { queryOptions } from "@tanstack/react-query";
import { getCatalog } from "./catalog.functions";
import type { Database } from "@/integrations/supabase/types";
export type Product = Database["public"]["Tables"]["products"]["Row"] & { displayImages: string[] };
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Settings = Database["public"]["Tables"]["shop_settings"]["Row"];
export const catalogOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60_000,
});
export function whatsappUrl(number: string, message: string) {
  const digits = number.replace(/[\s()+-]/g, "");
  return /^\d{8,15}$/.test(digits)
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message.slice(0, 3000))}`
    : null;
}
export function filterProducts(products: Product[], search: string, category: string, color = "") {
  return products.filter(
    (p) =>
      (!category ||
        category === "custom" ||
        p.category_id === category ||
        (category === "bedroom" && p.category_id === "beds")) &&
      (!color || p.colors.some((value) => value.toLowerCase() === color.toLowerCase())) &&
      `${p.name} ${p.description} ${p.material} ${p.finish} ${p.colors.join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | MI Furniture` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | MI Furniture` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
