import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { catalogOptions, pageHead } from "@/lib/catalog";
import { StoreShell, WhatsAppButton } from "@/components/furniture/store";
import { InquiryForm } from "@/components/furniture/inquiry-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Maximize2, ArrowLeft } from "lucide-react";
export const Route = createFileRoute("/products/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogOptions);
    const p = data.products.find((p) => p.id === params.id);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Furniture unavailable",
      loaderData?.description ?? "Furniture details and custom quotation.",
    ),
  component: ProductPage,
});
function ProductPage() {
  const { data } = useSuspenseQuery(catalogOptions);
  const { id } = Route.useParams();
  const p = data.products.find((p) => p.id === id);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  if (!p) return null;
  const image = p.displayImages[active] ?? p.displayImages[0];
  return (
    <StoreShell>
      <section className="section">
        <div className="wrap">
          <Button asChild variant="link" className="mb-6 pl-0">
            <Link to="/collections">
              <ArrowLeft />
              Back to collections
            </Link>
          </Button>
          <div className="detail-grid">
            <div>
              <div className="relative">
                {image ? (
                  <img className="detail-image" src={image} alt={p.name} />
                ) : (
                  <div className="detail-image" aria-hidden="true" />
                )}
                {image && (
                  <Button
                    className="absolute bottom-4 right-4"
                    variant="outline"
                    size="icon"
                    aria-label="Enlarge product image"
                    onClick={() => setOpen(true)}
                  >
                    <Maximize2 />
                  </Button>
                )}
              </div>
              <div className="thumbnails">
                {p.displayImages.map((image, i) => (
                  <Button
                    key={image}
                    variant="outline"
                    className="h-auto p-0"
                    aria-label={`View image ${i + 1}`}
                    onClick={() => setActive(i)}
                  >
                    <img src={image} alt={`${p.name} view ${i + 1}`} />
                  </Button>
                ))}
              </div>
              {p.inspiration && (
                <p className="inspiration-note">
                  AI-created design inspiration, not a photograph of an actual showroom product.
                </p>
              )}
            </div>
            <div className="detail-copy">
              <div className="eyebrow">
                {data.categories.find((c) => c.id === p.category_id)?.name ?? "Custom furniture"}
              </div>
              <h1>{p.name}</h1>
              <p className="price">{p.price}</p>
              <p className="body-copy">{p.description}</p>
              <dl className="detail-specs">
                <div>
                  <dt>Material</dt>
                  <dd>{p.material || "Choose at consultation"}</dd>
                </div>
                <div>
                  <dt>Finishing</dt>
                  <dd>{p.finish || "Custom finish available"}</dd>
                </div>
                <div>
                  <dt>Available colors</dt>
                  <dd>{p.colors.join(", ") || "Your choice"}</dd>
                </div>
                <div>
                  <dt>Dimensions</dt>
                  <dd>{p.dimensions}</dd>
                </div>
              </dl>
              <WhatsAppButton message={`Hello, I would like a quotation for ${p.name}.`} />
              <div className="mt-9">
                <h2 className="form-title">Inquire about this piece.</h2>
                <InquiryForm kind="product" productName={p.name} />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gallery-dialog">
          <DialogTitle>{p.name}</DialogTitle>
          {image && <img src={image} alt={p.name} />}
        </DialogContent>
      </Dialog>
    </StoreShell>
  );
}
