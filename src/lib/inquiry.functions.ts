import { createServerFn } from "@tanstack/react-start";
import { inspirationUploadSchema } from "@/lib/inquiry";

export const prepareInspirationUpload = createServerFn({ method: "POST" })
  .inputValidator((input) => inspirationUploadSchema.parse(input))
  .handler(async ({ data }) => {
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[data.type];
    const path = `inquiries/${crypto.randomUUID()}.${extension}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: upload, error } = await supabaseAdmin.storage
      .from("inspiration-images")
      .createSignedUploadUrl(path);
    if (error || !upload) throw new Error("The picture upload could not be prepared.");
    return { path: upload.path, token: upload.token };
  });
