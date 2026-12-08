import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { catalogOptions, filterProducts } from "@/lib/catalog";
import { StoreShell, PageHeading, ProductCard } from "./store";
import { Button } from "@/components/ui/button";
export function CollectionPage({ category = "" }: { category?: string }) {
  const { data } = useSuspenseQuery(catalogOptions);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [color, setColor] = useState("");
  const current = data.categories.find((c) => c.id === category);
  const colors = [...new Set(filterProducts(data.products, "", category).flatMap((p) => p.colors))].sort((a, b) => a.localeCompare(b));
  const products = filterProducts(data.products, search, category, color).sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : Number(b.featured) - Number(a.featured),
  );
  return (
    <StoreShell>
      <PageHeading
        eyebrow="Our collections"
        title={current?.name ?? "Furniture for the way you live."}
        description="Thoughtfully designed pieces for every room. Find inspiration, then make it your own."
      />
      <section className="section">
        <div className="wrap catalog-layout">
          <aside>
            <h3 className="text-2xl">Collections</h3>
            <nav className="filter-list" aria-label="Furniture categories">
              <Link to="/collections" className={!category ? "active" : ""}>
                All furniture
              </Link>
              {data.categories.map((c) => (
                <Link
                  key={c.id}
                  to="/collections/$category"
                  params={{ category: c.id }}
                  className={category === c.id ? "active" : ""}
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </aside>
          <div>
            <div className="catalog-toolbar">
              <label className="search-field">
                <Search />
                <input
                  aria-label="Search products"
                  placeholder="Find your perfect piece…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <select
                aria-label="Furniture colour"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="max-w-40 text-xs"
              >
                <option value="">All colours</option>
                {colors.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              <span className="text-[11px] text-muted-foreground">{products.length} pieces</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="max-w-40 text-xs"
              >
                <option value="featured">Featured first</option>
                <option value="name">Name: A–Z</option>
              </select>
            </div>
            {products.length ? (
              <>
                <div className="product-grid">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                <p className="inspiration-note">
                  AI-created design inspiration is labeled on each piece. Confirm your materials,
                  finish and measurements when requesting a quote.
                </p>
              </>
            ) : (
              <div className="empty-state">
                <h2>{search ? "No matching furniture" : "Made around your ideas."}</h2>
                <p>
                  {search
                    ? "Try a different name, colour or collection."
                    : "Share your requirements for this collection and we’ll discuss a custom design."}
                </p>
                <Button asChild className="mt-6" size="lg">
                  <Link to="/custom-furniture">
                    Request a custom piece
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
