import { z } from "zod";
export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(255),
  phone: z.string().max(40),
  message: z.string().trim().min(1).max(3000),
  kind: z.enum(["contact", "custom", "product"]),
  product_name: z.string().max(150),
  attachments: z.array(z.string()).max(3),
});
