import { z } from "zod";
export const inspirationUploadSchema = z.object({
  name: z.string().trim().min(1).max(255),
  type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024),
});
export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(255),
  phone: z.string().max(40),
  message: z.string().trim().min(1).max(3000),
  kind: z.enum(["contact", "custom", "product"]),
  product_name: z.string().max(150),
  attachments: z.array(z.string()).max(3),
});
