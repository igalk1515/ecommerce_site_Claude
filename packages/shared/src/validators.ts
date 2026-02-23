import { z } from 'zod';

// ─── Auth ───────────────────────────────────────────────────────────────────

export const AdminLoginSchema = z.object({
  email: z.string().email('כתובת אימייל לא תקינה'),
  password: z.string().min(6, 'סיסמה חייבת להכיל לפחות 6 תווים'),
});
export type AdminLoginInput = z.infer<typeof AdminLoginSchema>;

// ─── Category ───────────────────────────────────────────────────────────────

export const CategorySchema = z.object({
  name: z.string().min(1, 'שם קטגוריה הוא שדה חובה').max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'slug must be lowercase letters, numbers, and hyphens only'),
  imageUrl: z.string().url().nullable().optional(),
  position: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});
export type CategoryInput = z.infer<typeof CategorySchema>;

// ─── Brand ──────────────────────────────────────────────────────────────────

export const BrandSchema = z.object({
  name: z.string().min(1, 'שם מותג הוא שדה חובה').max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'slug must be lowercase'),
  logoUrl: z.string().url().nullable().optional(),
  isActive: z.boolean().default(true),
});
export type BrandInput = z.infer<typeof BrandSchema>;

// ─── Product Variant ─────────────────────────────────────────────────────────

export const ProductVariantSchema = z.object({
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  sku: z.string().min(1, 'SKU הוא שדה חובה').max(100),
  price: z.number().int().positive('מחיר חייב להיות חיובי'),
  compareAtPrice: z.number().int().positive().nullable().optional(),
  stock: z.number().int().min(0).default(0),
});
export type ProductVariantInput = z.infer<typeof ProductVariantSchema>;

// ─── Product ─────────────────────────────────────────────────────────────────

export const ProductSchema = z.object({
  name: z.string().min(1, 'שם מוצר הוא שדה חובה').max(255),
  description: z.string().nullable().optional(),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, 'slug must be lowercase letters, numbers, and hyphens'),
  categoryId: z.string().cuid(),
  brandId: z.string().cuid().nullable().optional(),
  isActive: z.boolean().default(true),
  variants: z.array(ProductVariantSchema).min(1, 'חייב להיות לפחות גרסה אחת'),
});
export type ProductInput = z.infer<typeof ProductSchema>;

// ─── Cart ────────────────────────────────────────────────────────────────────

export const AddToCartSchema = z.object({
  variantId: z.string().cuid('מזהה גרסה לא תקין'),
  quantity: z.number().int().positive().max(99),
});
export type AddToCartInput = z.infer<typeof AddToCartSchema>;

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(99),
});
export type UpdateCartItemInput = z.infer<typeof UpdateCartItemSchema>;

// ─── Checkout ────────────────────────────────────────────────────────────────

export const AddressSchema = z.object({
  name: z.string().min(2, 'שם מלא חובה').max(255),
  phone: z.string().min(9, 'מספר טלפון לא תקין').max(20),
  street: z.string().min(3, 'כתובת חובה').max(255),
  city: z.string().min(2, 'עיר חובה').max(100),
  zip: z.string().max(20).nullable().optional(),
});

export const CheckoutSchema = z.object({
  email: z.string().email('כתובת אימייל לא תקינה'),
  phone: z.string().min(9, 'מספר טלפון לא תקין').max(20).optional(),
  shippingMethod: z.enum(['pickup', 'delivery']),
  address: AddressSchema.optional(),
  notes: z.string().max(500).optional(),
}).refine(
  (data) => {
    if (data.shippingMethod === 'delivery') {
      return !!data.address;
    }
    return true;
  },
  { message: 'כתובת משלוח חובה עבור משלוח', path: ['address'] }
);
export type CheckoutInput = z.infer<typeof CheckoutSchema>;

// ─── Order Status ────────────────────────────────────────────────────────────

export const OrderStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'FULFILLED', 'CANCELED', 'REFUNDED']),
});
export type OrderStatusUpdateInput = z.infer<typeof OrderStatusUpdateSchema>;

// ─── Shipping Settings ────────────────────────────────────────────────────────

export const ShippingSettingsSchema = z.object({
  pickupEnabled: z.boolean(),
  pickupAddress: z.string().min(1).max(500),
  deliveryPrice: z.number().int().min(0),
  freeShippingThreshold: z.number().int().min(0),
  slaText: z.string().max(255),
});
export type ShippingSettingsInput = z.infer<typeof ShippingSettingsSchema>;
