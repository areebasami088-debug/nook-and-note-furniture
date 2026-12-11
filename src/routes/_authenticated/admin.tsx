import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { catalogOptions, pageHead, type Product } from "@/lib/catalog";
import type { Database } from "@/integrations/supabase/types";
import { StoreShell, PageHeading } from "@/components/furniture/store";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Plus, Trash2, Save, LogOut, X } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    ...pageHead(
      "Furniture Shop Management",
      "Manage furniture products, collections, showroom details and customer inquiries.",
    ),
    meta: [
      ...pageHead(
        "Furniture Shop Management",
        "Manage furniture products, collections, showroom details and customer inquiries.",
      ).meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});
type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];
function AdminPage() {
  const { data } = useSuspenseQuery(catalogOptions);
  const qc = useQueryClient();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [tab, setTab] = useState("Products");
  const [editing, setEditing] = useState<Product | null>(null);
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [categoryEditing, setCategoryEditing] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState("");
  useEffect(() => {
    void supabase.auth.getUser().then(async ({ data: user }) => {
      if (!user.user) {
        setAllowed(false);
        return;
      }
      const result = await supabase.rpc("has_role", { _user_id: user.user.id, _role: "admin" });
      setAllowed(result.data === true);
    });
  }, []);
  async function refresh() {
    await qc.invalidateQueries({ queryKey: ["catalog"] });
  }
  async function loadInquiries() {
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      toast.error("Could not load inquiries.");
      return;
    }
    setInquiries(data ?? []);
  }
  useEffect(() => {
    if (allowed && tab === "Inquiries") void loadInquiries();
  }, [allowed, tab]);
  async function saveProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const row = {
      name: String(fd.get("name") ?? "").trim(),
      category_id: String(fd.get("category") ?? "") || null,
      description: String(fd.get("description") ?? ""),
      price: String(fd.get("price") ?? "") || "Contact for Price",
      dimensions: String(fd.get("dimensions") ?? "Made to your measurements"),
      material: String(fd.get("material") ?? ""),
      finish: String(fd.get("finish") ?? ""),
      colors: String(fd.get("colors") ?? "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      images,
      featured: fd.get("featured") === "on",
      inspiration: fd.get("inspiration") === "on",
    };
    if (!row.name || row.name.length > 150 || !images.length) {
      toast.error("Add a product name and at least one image.");
      return;
    }
    setBusy(true);
    const { error } = editing
      ? await supabase.from("products").update(row).eq("id", editing.id)
      : await supabase.from("products").insert(row);
    setBusy(false);
    if (error) {
      toast.error("Could not save the product.");
      return;
    }
    setModal(false);
    toast.success("Product saved.");
    await refresh();
  }
  async function upload(files: FileList | null) {
    if (!files) return;
    setBusy(true);
    try {
      const paths = [...images];
      for (const file of Array.from(files)) {
        if (
          file.size > 5 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        )
          throw new Error("Use JPG, PNG or WebP images under 5 MB.");
        const path = `products/${crypto.randomUUID()}.${file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"}`;
        const { error } = await supabase.storage.from("furniture-images").upload(path, file);
        if (error) throw error;
        paths.push(path);
      }
      setImages(paths);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  async function removeProduct(p: Product) {
    if (!window.confirm(`Delete ${p.name}?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) {
      toast.error("Could not delete product.");
      return;
    }
    await refresh();
  }
  async function saveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const row = {
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      whatsapp: String(fd.get("whatsapp") ?? "").trim(),
      address: String(fd.get("address") ?? "").trim(),
    };
    if (row.whatsapp && !/^[\d\s()+-]{8,24}$/.test(row.whatsapp)) {
      toast.error("Enter a valid WhatsApp number with country code.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.from("shop_settings").update(row).eq("id", 1);
    setBusy(false);
    if (error) {
      toast.error("Could not save shop details.");
      return;
    }
    toast.success("Shop details updated.");
    await refresh();
  }
  async function saveCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = categoryName.trim();
    if (!name || name.length > 100) return;
    const id =
      categoryEditing ??
      `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto.randomUUID().slice(0, 6)}`;
    const { error } = categoryEditing
      ? await supabase.from("categories").update({ name }).eq("id", id)
      : await supabase
          .from("categories")
          .insert({ id, name, position: data.categories.length + 1 });
    if (error) {
      toast.error("Could not save category.");
      return;
    }
    setCategoryName("");
    setCategoryEditing(null);
    await refresh();
  }
  async function removeCategory(id: string) {
    if (!window.confirm("Remove this category? Its products will remain in All furniture.")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      toast.error("Could not remove category.");
      return;
    }
    await refresh();
  }
  if (allowed === null)
    return (
      <StoreShell>
        <div className="empty-state">Checking management access…</div>
      </StoreShell>
    );
  if (!allowed)
    return (
      <StoreShell>
        <div className="empty-state">
          <h2>Management access needs approval.</h2>
          <p>Your account is signed in, but has not been approved to manage this shop.</p>
          <Button variant="outline" className="mt-6" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Button>
        </div>
      </StoreShell>
    );
  return (
    <StoreShell>
      <PageHeading
        eyebrow="Your showroom, at a glance"
        title="Shop management"
        description="Furniture collections, business details and customer conversations."
      />
      <section className="section">
        <div className="wrap">
          <div className="flex items-center justify-between mb-6">
            <div className="admin-tabs mb-0">
              {["Products", "Categories", "Inquiries", "Shop details"].map((t) => (
                <Button
                  key={t}
                  variant={tab === t ? "default" : "outline"}
                  onClick={() => setTab(t)}
                >
                  {t}
                </Button>
              ))}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={() => supabase.auth.signOut()}
            >
              <LogOut />
            </Button>
          </div>
          {tab === "Products" && (
            <>
              <Button
                onClick={() => {
                  setEditing(null);
                  setImages([]);
                  setModal(true);
                }}
              >
                <Plus />
                Add product
              </Button>
              <div className="admin-list mt-5">
                {data.products.map((p) => (
                  <div className="admin-row" key={p.id}>
                    {p.displayImages[0] ? (
                      <img src={p.displayImages[0]} alt={p.name} />
                    ) : (
                      <span className="w-[75px] h-[60px] shrink-0" aria-hidden="true" />
                    )}
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.price}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => {
                        setEditing(p);
                        setImages(p.images);
                        setModal(true);
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${p.name}`}
                      onClick={() => removeProduct(p)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "Categories" && (
            <>
              <form onSubmit={saveCategory} className="flex gap-3 max-w-xl">
                <input
                  aria-label="Category name"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  maxLength={100}
                  required
                  placeholder="Category name"
                />
                <Button type="submit">
                  <Save />
                  {categoryEditing ? "Save" : "Add category"}
                </Button>
              </form>
              <div className="admin-list mt-4">
                {data.categories.map((c) => (
                  <div className="admin-row" key={c.id}>
                    <div>{c.name}</div>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => {
                        setCategoryEditing(c.id);
                        setCategoryName(c.name);
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => removeCategory(c.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "Shop details" && (
            <form className="form-grid max-w-2xl" onSubmit={saveSettings}>
              <label className="wide">
                Shop name
                <input name="name" defaultValue={data.settings?.name} maxLength={150} />
              </label>
              <label>
                Phone number
                <input name="phone" defaultValue={data.settings?.phone} maxLength={40} />
              </label>
              <label>
                WhatsApp (with country code)
                <input name="whatsapp" defaultValue={data.settings?.whatsapp} maxLength={24} />
              </label>
              <label className="wide">
                Confirmed shop address
                <textarea name="address" defaultValue={data.settings?.address} maxLength={500} />
              </label>
              <Button disabled={busy} type="submit">
                <Save />
                {busy ? "Saving…" : "Save details"}
              </Button>
            </form>
          )}
          {tab === "Inquiries" && (
            <div className="admin-list">
              {!inquiries.length && <div className="empty-state">No customer inquiries yet.</div>}
              {inquiries.map((i) => (
                <div className="admin-row" key={i.id}>
                  <div>
                    <h3>{i.name}</h3>
                    <p>
                      {new Date(i.created_at).toLocaleDateString()} · {i.kind}
                      {i.product_name && ` · ${i.product_name}`}
                    </p>
                    <p>
                      <a href={`mailto:${i.email}`}>{i.email}</a> · {i.phone}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap">{i.message}</p>
                    <div className="flex gap-2 mt-3">
                      {i.attachments.map((path, j) => (
                        <Button
                          key={path}
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            const { data, error } = await supabase.storage
                              .from("inspiration-images")
                              .createSignedUrl(path, 300);
                            if (error || !data) {
                              toast.error("Could not open image.");
                              return;
                            }
                            window.open(data.signedUrl, "_blank", "noopener,noreferrer");
                          }}
                        >
                          Inspiration {j + 1}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <select
                    aria-label={`Status for ${i.name}`}
                    className="max-w-36"
                    value={i.status}
                    onChange={async (e) => {
                      const { error } = await supabase
                        .from("inquiries")
                        .update({ status: e.target.value })
                        .eq("id", i.id);
                      if (error) {
                        toast.error("Status could not be saved.");
                        return;
                      }
                      await loadInquiries();
                    }}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle>{editing ? "Edit furniture" : "Add furniture"}</DialogTitle>
          <form onSubmit={saveProduct} className="form-grid">
            <label className="wide">
              Product name
              <input name="name" required maxLength={150} defaultValue={editing?.name} />
            </label>
            <label>
              Category
              <select name="category" defaultValue={editing?.category_id ?? ""}>
                <option value="">Uncategorized</option>
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Price
              <input
                name="price"
                defaultValue={editing?.price ?? "Contact for Price"}
                maxLength={100}
              />
            </label>
            <label className="wide">
              Description
              <textarea name="description" defaultValue={editing?.description} maxLength={3000} />
            </label>
            <label>
              Material
              <input name="material" defaultValue={editing?.material} maxLength={300} />
            </label>
            <label>
              Finishing
              <input name="finish" defaultValue={editing?.finish} maxLength={300} />
            </label>
            <label className="wide">
              Dimensions / custom sizes
              <input
                name="dimensions"
                defaultValue={editing?.dimensions ?? "Made to your measurements"}
                maxLength={300}
              />
            </label>
            <label className="wide">
              Colors (separate with commas)
              <input name="colors" defaultValue={editing?.colors.join(", ")} maxLength={300} />
            </label>
            <label className="wide">
              Product pictures
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => upload(e.target.files)}
              />
            </label>
            <div className="wide grid gap-2">
              {images.map((image, j) => (
                <div key={image} className="flex gap-3 items-center">
                  <span className="text-xs flex-1">
                    Picture {j + 1}
                    {!image.startsWith("/") && !image.startsWith("https://") ? " · Uploaded" : ""}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove picture ${j + 1}`}
                    onClick={() => setImages(images.filter((_, i) => i !== j))}
                  >
                    <X />
                  </Button>
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <input
                name="featured"
                type="checkbox"
                className="w-auto"
                defaultChecked={editing?.featured}
              />
              Featured on home page
            </label>
            <label className="flex items-center gap-2">
              <input
                name="inspiration"
                type="checkbox"
                className="w-auto"
                defaultChecked={editing?.inspiration}
              />
              Design inspiration image
            </label>
            <Button type="submit" disabled={busy} className="wide">
              <Save />
              {busy ? "Saving…" : "Save product"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </StoreShell>
  );
}
