import { createFileRoute } from "@tanstack/react-router";
import { StoreShell, PageHeading, craft } from "@/components/furniture/store";
import { InquiryForm } from "@/components/furniture/inquiry-form";
import { catalogOptions, pageHead } from "@/lib/catalog";
import { Ruler, Palette, Layers, PencilRuler } from "lucide-react";
export const Route = createFileRoute("/custom-furniture")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Custom Furniture — Made to Measure",
      "Order furniture tailored to your designs, measurements, colors, materials and finishing preferences. Share inspiration pictures and request a quote.",
    ),
  component: CustomPage,
});
function CustomPage() {
  return (
    <StoreShell>
      <PageHeading
        eyebrow="Designed by you. Crafted by us."
        title="Custom Furniture"
        description="Your space is personal. Your furniture should be, too. Tell us what you have in mind and let’s bring it to life."
      />
      <section className="section">
        <div className="wrap form-layout">
          <div>
            <img
              src={craft.url}
              alt="Hands carefully finishing bespoke wooden furniture"
              className="aspect-[4/3]"
            />
            <h2 className="mt-8">Every detail, your choice.</h2>
            <p className="body-copy mt-5">
              We manufacture furniture for homes, offices and commercial spaces according to your
              requirements. From an inspiration picture to a completely original design, your
              preferences guide the piece.
            </p>
            <div className="grid grid-cols-2 gap-6 mt-8">
              {[
                { icon: PencilRuler, text: "Your design" },
                { icon: Ruler, text: "Your measurements" },
                { icon: Palette, text: "Your colors & finish" },
                { icon: Layers, text: "Your materials" },
              ].map((p) => (
                <div className="flex gap-3 items-center text-xs" key={p.text}>
                  <p.icon size={20} className="text-primary" />
                  {p.text}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="form-title">Tell us about your piece.</h2>
            <InquiryForm kind="custom" />
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
