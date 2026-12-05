import { createFileRoute } from "@tanstack/react-router";
import { CollectionPage } from "@/components/furniture/collection";
import { catalogOptions, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/collections/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Furniture Collections",
      "Discover luxury sofas, coffee tables, beds, dining sets and furniture designs made for your space.",
    ),
  component: CollectionPage,
});
