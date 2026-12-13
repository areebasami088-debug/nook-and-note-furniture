import { Link, useLocation } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  Armchair,
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  Search,
  MessageCircle,
  Phone,
  MapPin,
  Ruler,
  Gem,
  Hammer,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { catalogOptions, whatsappUrl, type Product } from "@/lib/catalog";
import hero from "@/assets/living-room.webp.asset.json";
import homeHero from "@/assets/mi-furniture-living-room.webp.asset.json";
import craft from "@/assets/craft.webp.asset.json";
export { hero, craft };
export function WhatsAppButton({
  message = "Hello, I would like to inquire about custom furniture.",
  floating = false,
}: {
  message?: string;
  floating?: boolean;
}) {
  const { data } = useSuspenseQuery(catalogOptions);
  const url = whatsappUrl(data.settings?.whatsapp ?? "", message);
  return (
    <Button
      asChild
      variant={floating ? "whatsapp" : "outline"}
      size={floating ? "icon" : "lg"}
      className={floating ? "whatsapp-float h-12 w-12" : ""}
    >
      <a
        href={url ?? "/contact"}
        {...(url ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        aria-label={floating ? "Contact on WhatsApp" : undefined}
        title={url ? "Contact on WhatsApp" : "Contact us — WhatsApp number awaiting confirmation"}
      >
        <MessageCircle />
        {!floating && "WhatsApp inquiry"}
      </a>
    </Button>
  );
}
export function StoreShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const { data } = useSuspenseQuery(catalogOptions);
  const location = useLocation();
  const links = [
    { to: "/", label: "Home" },
    { to: "/collections", label: "Collections" },
    { to: "/custom-furniture", label: "Custom Furniture" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
  ] as const;
  return (
    <>
      <div className="topbar">BEAUTIFULLY CRAFTED. THOUGHTFULLY CUSTOMIZED. UNIQUELY YOURS.</div>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link to="/" className="wordmark">
            <span className="brand-symbol">
              <Armchair size={21} strokeWidth={1.2} />
            </span>
            <span>
              <strong>{data.settings?.name || "Furniture"}</strong>
              <small>CRAFTED FOR YOUR SPACE</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main navigation">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={location.pathname === l.to ? "active" : ""}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="header-tools">
            <Button asChild variant="ghost" size="icon">
              <Link to="/collections" aria-label="Search furniture">
                <Search size={18} />
              </Link>
            </Button>
            <Button asChild className="desktop-only h-9 text-[10px]">
              <Link to="/custom-furniture">
                Get a quote
                <ArrowUpRight size={14} />
              </Link>
            </Button>
            <Button
              className="mobile-only"
              variant="ghost"
              size="icon"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-menu">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={location.pathname === l.to ? "active" : ""} onClick={() => setMenu(false)}>
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Link to="/" className="wordmark">
                <span className="brand-symbol">
                  <Armchair size={21} />
                </span>
                <span>
                  <strong>{data.settings?.name || "Furniture"}</strong>
                  <small>CRAFTED FOR YOUR SPACE</small>
                </span>
              </Link>
              <p className="mt-5 max-w-64">
                Beautiful furniture for homes, offices and the spaces in between. Made to reflect
                you.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <div className="footer-links">
                <Link to="/collections">Our collections</Link>
                <Link to="/custom-furniture">Custom furniture</Link>
                <Link to="/about">Our craftsmanship</Link>
              </div>
            </div>
            <div>
              <h4>Get in touch</h4>
              <div className="footer-links">
                <Link to="/contact">Contact us</Link>
                <Link to="/custom-furniture">Request a quote</Link>
                <Link to="/admin">Shop management</Link>
              </div>
            </div>
            <div>
              <h4>Our showroom</h4>
              <p>{data.settings?.address || "Showroom address awaiting confirmation"}</p>
              <p className="mt-3">
                {data.settings?.phone || "Contact number awaiting confirmation"}
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 {data.settings?.name || "Furniture"}. All rights reserved.</span>
            <span>Made with care. Made for you.</span>
          </div>
        </div>
      </footer>
      <WhatsAppButton floating />
    </>
  );
}
export function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <Link to="/products/$id" params={{ id: product.id }} className="product-photo">
        {product.displayImages[0] ? (
          <img src={product.displayImages[0]} alt={product.name} loading="lazy" />
        ) : (
          <div className="aspect-[1.24]" aria-hidden="true" />
        )}
        {product.inspiration && <span className="product-tag">DESIGN INSPIRATION</span>}
      </Link>
      <div className="product-info">
        <div>
          <Link to="/products/$id" params={{ id: product.id }}>
            <h3>{product.name}</h3>
          </Link>
          <p>{product.price}</p>
          {product.colors.length > 0 && <p>{product.colors.filter((color) => !color.toLowerCase().startsWith("custom")).join(" · ")}</p>}
        </div>
        <Button asChild variant="ghost" size="icon">
          <Link to="/products/$id" params={{ id: product.id }} aria-label={`View ${product.name}`}>
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </article>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <div className="wrap">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}
export function HomePage() {
  const { data } = useSuspenseQuery(catalogOptions);
  const featured = data.products.filter((p) => p.featured).sort((a,b)=>Number(a.inspiration)-Number(b.inspiration)).slice(0, 6);
  const categoryIds = ["sofas", "coffee-tables", "beds", "dining"];
  return (
    <StoreShell>
      <section className="hero">
        <img
          src={homeHero.url}
          alt="Blue sectional sofa, colourful armchairs and round coffee tables in an elegant living room"
          width={1344}
          height={756}
          fetchPriority="high"
        />
        <div className="wrap hero-inner">
          <div className="eyebrow">Made with passion. Made for you.</div>
          <h1>
            Transform Your Space
            <br />
            With <em>Beautiful</em>
            <br />
            <em>Furniture</em>
          </h1>
          <p>Premium Quality Furniture, Crafted to Match Your Style.</p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/collections">
                Shop Now
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="hero" size="lg">
              <Link to="/contact">
                Contact Us
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="hero-bottom">
            <span>LUXURY LIVING, DOWN TO THE LAST DETAIL</span>
            <span className="hero-pagination">
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
      </section>
      <div className="promise-strip">
        <div className="wrap promises">
          {[
            { icon: Hammer, title: "Expert craftsmanship", sub: "Care in every detail" },
            { icon: Ruler, title: "Made to measure", sub: "Designed around you" },
            { icon: Gem, title: "Thoughtful materials", sub: "Beautiful inside and out" },
            { icon: MessageCircle, title: "Personal assistance", sub: "From idea to your space" },
          ].map((p) => (
            <div className="promise" key={p.title}>
              <p.icon />
              <div>
                <strong>{p.title}</strong>
                <small>{p.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="section-intro">
            <div>
              <div className="eyebrow">Find your inspiration</div>
              <h2>A place for every piece.</h2>
              <p>Discover furniture that brings your space to life.</p>
            </div>
            <Button asChild variant="link">
              <Link to="/collections">
                Explore all collections
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="category-grid">
            {categoryIds.map((id) => {
              const c = data.categories.find((c) => c.id === id);
              if (!c) return null;
              return (
                <Link
                  key={id}
                  to="/collections/$category"
                  params={{ category: id }}
                  className="category-tile"
                >
                  <img src={c.image || hero.url} alt={c.name} loading="lazy" />
                  <div className="tile-caption">
                    <h3>
                      {id === "sofas"
                        ? "Sofas & Seating"
                        : id === "coffee-tables"
                          ? "Coffee Tables"
                          : id === "beds"
                            ? "Beds & Bedrooms"
                            : "Dining Furniture"}
                    </h3>
                    <ArrowUpRight />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section bg-secondary">
        <div className="wrap">
          <div className="section-intro">
            <div>
              <div className="eyebrow">Considered design. Timeless appeal.</div>
              <h2>Pieces to fall in love with.</h2>
              <p>Explore a few ideas for your next beautiful space.</p>
            </div>
            <Button asChild variant="link">
              <Link to="/collections">
                View all furniture
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="product-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <p className="inspiration-note">
            Original sample photographs are shown alongside clearly labeled AI-created design inspiration.
            Confirm materials, measurements and finishing when requesting a quote.
          </p>
        </div>
      </section>
      <section className="craft-band">
        <img
          src={craft.url}
          alt="Furniture craftsman carefully finishing a wooden table"
          loading="lazy"
        />
        <div className="craft-copy">
          <div className="eyebrow">Your vision. Our craftsmanship.</div>
          <h2>
            Not just furniture.
            <br />A piece of <em>you.</em>
          </h2>
          <p>
            A particular size. A favorite finish. A design you can’t stop thinking about. We create
            custom furniture around your ideas, your needs, and the way you live.
          </p>
          <div className="craft-features">
            <span>YOUR DESIGN</span>
            <span>YOUR DIMENSIONS</span>
            <span>YOUR FINISH</span>
          </div>
          <Button asChild size="lg">
            <Link to="/custom-furniture">
              Create your custom piece
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="text-center">
            <div className="eyebrow mb-4">The difference is in the details</div>
            <h2>Crafted with purpose.</h2>
          </div>
          <div className="why-grid">
            {[
              {
                icon: Hammer,
                title: "Craftsmanship first",
                copy: "Carefully considered details, from the initial design to the finishing touches.",
              },
              {
                icon: Ruler,
                title: "Uniquely yours",
                copy: "Furniture tailored to your measurements, materials and personal style.",
              },
              {
                icon: Leaf,
                title: "Materials that matter",
                copy: "Select the materials and finishes that feel right for your furniture.",
              },
              {
                icon: ShieldCheck,
                title: "A personal approach",
                copy: "A conversation about your space, with thoughtful guidance along the way.",
              },
            ].map((p) => (
              <div key={p.title}>
                <p.icon />
                <h3>{p.title}</h3>
                <p>{p.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="cta-band">
        <div className="wrap">
          <div>
            <h2>Let’s make something beautiful.</h2>
            <p>Tell us what you have in mind. We’ll take it from there.</p>
          </div>
          <Button asChild size="lg">
            <Link to="/contact">
              Start a conversation
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
    </StoreShell>
  );
}
