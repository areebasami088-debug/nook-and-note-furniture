import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import { StoreShell, PageHeading, WhatsAppButton } from "@/components/furniture/store";
import { InquiryForm } from "@/components/furniture/inquiry-form";
import { catalogOptions, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () =>
    pageHead(
      "Contact — Furniture Orders & Quotations",
      "Contact our furniture showroom to discuss a design, custom order or quotation.",
    ),
  component: ContactPage,
});
function ContactPage() {
  const { data } = useSuspenseQuery(catalogOptions);
  const s = data.settings;
  return (
    <StoreShell>
      <PageHeading
        eyebrow="A beautiful space starts with a conversation"
        title="Let’s talk furniture."
        description="Have a design in mind, a room to furnish, or a question about a piece? We’d love to hear from you."
      />
      <section className="section">
        <div className="wrap form-layout">
          <div>
            <h2>{s?.name || "Our showroom"}</h2>
            <p className="body-copy mt-5">
              Discuss furniture for your home, office or commercial space. Share your requirements
              and we’ll help you explore the possibilities.
            </p>
            <div className="contact-details">
              <div>
                <MapPin />
                <div>
                  <strong>Visit our showroom</strong>
                  <p>{s?.address || "Shop address awaiting confirmation"}</p>
                </div>
              </div>
              <div>
                <Phone />
                <div>
                  <strong>Call us</strong>
                  <p>
                    {s?.phone ? (
                      <a href={`tel:${s.phone}`}>{s.phone}</a>
                    ) : (
                      "Phone number awaiting confirmation"
                    )}
                  </p>
                </div>
              </div>
              <div>
                <MessageCircle />
                <div>
                  <strong>Chat on WhatsApp</strong>
                  <p>{s?.whatsapp || "WhatsApp number awaiting confirmation"}</p>
                </div>
              </div>
            </div>
            <WhatsAppButton />
            {s?.address && (
              <iframe
                title="Showroom location"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed`}
                className="mt-8 w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
          <div>
            <h2 className="form-title">Send us an inquiry.</h2>
            <InquiryForm />
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
