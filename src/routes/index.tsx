import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/furniture/store";
import { catalogOptions, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Beautiful Furniture, Crafted for Your Space",
      "Explore premium furniture collections and made-to-measure designs for your home, office and commercial space.",
    ),
  component: HomePage,
});
