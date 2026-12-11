import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Catalog connection is unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [p, c, s] = await Promise.all([
    client.from("products").select("*").order("created_at"),
    client.from("categories").select("*").order("position"),
    client.from("shop_settings").select("*").eq("id", 1).single(),
  ]);
  if (p.error || c.error || s.error)
    throw new Error("The collection could not be loaded. Please try again.");
  // Only image paths already published in the public catalog receive a signed URL.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const products = await Promise.all(
    (p.data ?? []).map(async (product) => ({
      ...product,
      displayImages: await Promise.all(
        product.images.map(async (image) => {
          if (image.startsWith("/") || image.startsWith("https://")) return image;
          const signed = await supabaseAdmin.storage
            .from("furniture-images")
            .createSignedUrl(image, 3600);
          return signed.data?.signedUrl.replace(url, import.meta.env["VITE_SUPABASE_URL"]) ?? "";
        }),
      ),
    })),
  );
  return { products, categories: c.data ?? [], settings: s.data };
});
