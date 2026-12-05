import { createFileRoute, Link } from "@tanstack/react-router";
import { StoreShell, PageHeading, craft, hero } from "@/components/furniture/store";
import { catalogOptions, pageHead } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Our Craftsmanship — About Our Furniture",
      "Learn about our custom furniture manufacturing, craftsmanship and commitment to thoughtfully made furniture.",
    ),
  component: AboutPage,
});
function AboutPage() {
  return (
    <StoreShell>
      <PageHeading
        eyebrow="The heart of what we do"
        title="Furniture, thoughtfully made."
        description="We manufacture and sell furniture that reflects the spaces you live in — and the way you want to live."
      />
      <section className="section">
        <div className="wrap form-layout">
          <img
            src={hero.url}
            alt="Thoughtfully furnished contemporary living space"
            className="aspect-[4/3]"
          />
          <div>
            <div className="eyebrow mb-5">Made for real life</div>
            <h2>
              Good design.
              <br />
              Personal craftsmanship.
            </h2>
            <p className="body-copy mt-6">
              Our work spans luxury, modern, classic and custom-designed furniture for homes,
              offices and commercial spaces. We bring together careful craftsmanship and your
              individual requirements to create pieces that feel at home in your space.
            </p>
            <p className="body-copy mt-5">
              Every project begins with your needs. Your design, dimensions, materials, colors and
              finishing preferences help shape the result. We focus on the details that make
              furniture both beautiful and practical.
            </p>
            <Button asChild size="lg" className="mt-7">
              <Link to="/custom-furniture">
                Explore custom furniture
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="craft-band">
        <img src={craft.url} alt="Woodworking and careful furniture finishing" />
        <div className="craft-copy">
          <div className="eyebrow">A commitment to your space</div>
          <h2>
            Quality is in
            <br />
            the considered details.
          </h2>
          <p>
            From the shape of a table to the finish of a cabinet, thoughtful choices make a
            difference. We work with you to choose the right design and materials for your
            furniture.
          </p>
          <Button asChild variant="hero" size="lg">
            <Link to="/contact">
              Meet your next piece
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <div className="wrap py-6">
        <p className="inspiration-note">
          Interior and workshop photographs are illustrative design imagery.
        </p>
      </div>
    </StoreShell>
  );
}
