import { describe, it, expect } from "vitest";
import { whatsappUrl, filterProducts, type Product } from "@/lib/catalog";
import { inquirySchema, inspirationUploadSchema } from "@/lib/inquiry";
const sofa: Product = {
  id: "sofa",
  name: "Curved Sofa",
  category_id: "sofas",
  description: "Cream fabric seating",
  material: "Fabric",
  finish: "Ivory",
  colors: [],
  images: [],
  displayImages: [],
  price: "Contact for Price",
  featured: true,
  inspiration: true,
  created_at: null,
  dimensions: "Made to your measurements",
};
describe("Furniture inquiry and browsing rules", () => {
  it("never invents a WhatsApp destination when no number is confirmed", () => {
    expect(whatsappUrl("", "Coffee table inquiry")).toBeNull();
  });
  it("encodes product inquiry text for a confirmed WhatsApp number", () => {
    expect(whatsappUrl("+92 300 1234567", "Sofa & table")).toBe(
      "https://wa.me/923001234567?text=Sofa%20%26%20table",
    );
  });
  it("routes inquiries to MI Furniture's confirmed Pakistan WhatsApp number", () => {
    expect(whatsappUrl("+92 315 2438483", "Furniture inquiry")).toBe(
      "https://wa.me/923152438483?text=Furniture%20inquiry",
    );
  });
  it("filters by product category and search together", () => {
    expect(filterProducts([sofa], "cream", "sofas")).toEqual([sofa]);
    expect(filterProducts([sofa], "cream", "dining")).toEqual([]);
  });
  it("includes custom designs across furniture categories", () => {
    expect(filterProducts([sofa], "", "custom")).toEqual([sofa]);
  });
  it("includes beds in the bedroom collection", () => {
    const bed = { ...sofa, category_id: "beds" };
    expect(filterProducts([bed], "", "bedroom")).toEqual([bed]);
  });
  it("keeps black, white and natural wood furniture independently browsable", () => {
    const black = { ...sofa, id: "black", colors: ["Black", "Golden"] };
    const white = { ...sofa, id: "white", colors: ["White", "Golden"] };
    const wood = { ...sofa, id: "wood", colors: ["Natural Wood", "Black"] };
    const products = [black, white, wood];
    expect(filterProducts(products, "", "", "Black")).toEqual([black, wood]);
    expect(filterProducts(products, "", "", "White")).toEqual([white]);
    expect(filterProducts(products, "", "", "Natural Wood")).toEqual([wood]);
    expect(filterProducts(products, "", "")).toEqual(products);
  });
  it("searches glossy and matte finishes without changing product images", () => {
    const glossy = { ...sofa, finish: "Glossy", images: ["original-black.jpg"] };
    const matte = { ...sofa, finish: "Matte", images: ["original-white.jpg"] };
    expect(filterProducts([glossy, matte], "glossy", "")).toEqual([glossy]);
    expect(filterProducts([glossy, matte], "matte", "")).toEqual([matte]);
    expect(glossy.images).toEqual(["original-black.jpg"]);
  });
  it("accepts custom inquiries with inspiration pictures", () => {
    expect(
      inquirySchema.safeParse({
        name: "Customer",
        email: "customer@example.com",
        phone: "",
        message: "Please make a table 120 cm long.",
        kind: "custom",
        product_name: "",
        attachments: ["inquiries/photo.jpg"],
      }).success,
    ).toBe(true);
  });
  it("accepts only supported inspiration images no larger than 5 MB", () => {
    const image = { name: "room.jpg", type: "image/jpeg", size: 5 * 1024 * 1024 };
    expect(inspirationUploadSchema.safeParse(image).success).toBe(true);
    expect(inspirationUploadSchema.safeParse({ ...image, size: image.size + 1 }).success).toBe(
      false,
    );
    expect(inspirationUploadSchema.safeParse({ ...image, type: "image/gif" }).success).toBe(false);
  });
  it("rejects an empty customer requirement", () => {
    expect(
      inquirySchema.safeParse({
        name: "Customer",
        email: "customer@example.com",
        phone: "",
        message: " ",
        kind: "custom",
        product_name: "",
        attachments: [],
      }).success,
    ).toBe(false);
  });
});
