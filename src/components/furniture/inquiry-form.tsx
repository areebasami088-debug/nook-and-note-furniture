import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { inquirySchema } from "@/lib/inquiry";
import { prepareInspirationUpload } from "@/lib/inquiry.functions";
import { CheckCircle2, Send, Upload, X } from "lucide-react";
import { toast } from "sonner";
export function InquiryForm({
  kind = "contact",
  productName = "",
}: {
  kind?: "contact" | "custom" | "product";
  productName?: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const prepareUpload = useServerFn(prepareInspirationUpload);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const parsed = inquirySchema.safeParse({
      name: values.get("name"),
      email: values.get("email"),
      phone: values.get("phone"),
      message: values.get("message"),
      kind,
      product_name: productName,
      attachments: [],
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    setBusy(true);
    const uploaded: string[] = [];
    try {
      for (const file of files) {
        const upload = await prepareUpload({
          data: { name: file.name, type: file.type, size: file.size },
        });
        const { error } = await supabase.storage
          .from("inspiration-images")
          .uploadToSignedUrl(upload.path, upload.token, file);
        if (error) throw error;
        uploaded.push(upload.path);
      }
      const { error } = await supabase
        .from("inquiries")
        .insert({ ...parsed.data, attachments: uploaded });
      if (error) throw error;
      setDone(true);
      toast.success("Your inquiry has been received.");
    } catch {
      toast.error("Your inquiry could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <div className="success-panel">
        <CheckCircle2 size={38} />
        <h2>Thank you for your inquiry.</h2>
        <p className="body-copy">
          Your requirements have been received. We look forward to discussing your furniture.
        </p>
        <Button
          className="mt-6"
          variant="outline"
          onClick={() => {
            setDone(false);
            setFiles([]);
          }}
        >
          Send another inquiry
        </Button>
      </div>
    );
  return (
    <form onSubmit={submit} className="form-grid">
      <label>
        Your name
        <input name="name" required maxLength={100} placeholder="Full name" />
      </label>
      <label>
        Email address
        <input name="email" type="email" required maxLength={255} placeholder="you@example.com" />
      </label>
      <label className="wide">
        Phone / WhatsApp number
        <input name="phone" type="tel" maxLength={40} placeholder="Your contact number" />
      </label>
      <label className="wide">
        {kind === "custom" ? "Your furniture requirements" : "Your message"}
        <textarea
          name="message"
          required
          maxLength={3000}
          placeholder={
            kind === "custom"
              ? "Tell us about your design, measurements, colors, materials and finishing preferences."
              : "What can we help you create?"
          }
        />
      </label>
      {kind === "custom" && (
        <div className="wide">
          <label>
            <span className="flex items-center gap-2">
              <Upload size={16} /> Inspiration pictures (optional)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => {
                const next = Array.from(e.target.files ?? []);
                if (
                  next.length > 3 ||
                  next.some(
                    (f) =>
                      f.size > 5 * 1024 * 1024 ||
                      !["image/jpeg", "image/png", "image/webp"].includes(f.type),
                  )
                ) {
                  toast.error("Choose up to 3 JPG, PNG or WebP images, each under 5 MB.");
                  e.target.value = "";
                  return;
                }
                setFiles(next);
              }}
            />
          </label>
          <p className="inspiration-note">Up to 3 images · JPG, PNG or WebP · 5 MB each</p>
          <div className="mt-3 grid gap-2">
            {files.map((f, i) => (
              <div key={f.name} className="flex items-center justify-between text-xs">
                <span>{f.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles(files.filter((_, j) => i !== j))}
                >
                  <X />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="wide">
        <Button size="lg" disabled={busy} type="submit">
          {busy ? "Sending…" : "Send inquiry"}
          <Send size={15} />
        </Button>
        <p className="inspiration-note">
          Your contact details are kept private and used to respond to your inquiry.
        </p>
      </div>
    </form>
  );
}
