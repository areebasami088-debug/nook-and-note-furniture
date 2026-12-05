import { createFileRoute, notFound } from "@tanstack/react-router";
import { CollectionPage } from "@/components/furniture/collection";
import { catalogOptions, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/collections/$category")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogOptions);
    const category = data.categories.find((c) => c.id === params.category);
    if (!category) throw notFound();
    return category;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Collection unavailable",
      `Explore ${loaderData?.name ?? "custom furniture"} designs and request your own measurements and finish.`,
    ),
  component: CategoryPage,
});
function CategoryPage() {
  const { category } = Route.useParams();
  return <CollectionPage category={category} />;
}
