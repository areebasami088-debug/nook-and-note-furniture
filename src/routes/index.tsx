import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/furniture/store";
import { catalogOptions, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Furniture Showroom in Liaquatabad, Karachi",
      "Visit MI Furniture in Liaquatabad Block 4, Karachi for bedroom sets, center tables, kitchen cabinets, wardrobes and custom furniture. Call 0315 2438483.",
    ),
  component: HomePage,
});
