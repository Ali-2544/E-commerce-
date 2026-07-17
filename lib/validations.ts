import { z } from 'zod';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ---------------------------------------------------------------------------
// Account profile
// ---------------------------------------------------------------------------
// Address fields are individually optional so a profile can be saved partially,
// but each is length-checked when present. Empty strings are normalised to null
// by the route so "cleared" and "never set" behave the same.
const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .transform((v) => v.trim())
    .optional()
    .nullable();

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  phone: optionalText(30),
  address: optionalText(160),
  city: optionalText(80),
  state: optionalText(80),
  zip: optionalText(20),
  country: optionalText(80),
});
export type ProfileInput = z.infer<typeof profileSchema>;

// ---------------------------------------------------------------------------
// Product query (list filters)
// ---------------------------------------------------------------------------
export const productSortValues = [
  'newest',
  'price-asc',
  'price-desc',
  'name-asc',
] as const;

export const productQuerySchema = z.object({
  category: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  search: z.string().optional(),
  sort: z.enum(productSortValues).default('newest'),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  inStock: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  onSale: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------
export const cartItemInputSchema = z.object({
  productId: z.string().min(1),
  size: z.string().min(1),
  color: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const cartPatchSchema = z.object({
  id: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const cartDeleteSchema = z.object({
  id: z.string().min(1),
});

// Guest cart merged on login.
export const cartMergeSchema = z.object({
  items: z.array(cartItemInputSchema).max(100),
});

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  size: z.string().min(1),
  color: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const shippingSchema = z.object({
  name: z.string().min(2, 'Full name is required').max(80),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(6, 'Enter a valid phone number').max(30),
  address: z.string().min(4, 'Address is required').max(160),
  city: z.string().min(2, 'City is required').max(80),
  state: z.string().min(1, 'State / region is required').max(80),
  zip: z.string().min(2, 'ZIP / postal code is required').max(20),
  country: z.string().min(2, 'Country is required').max(80),
});
export type ShippingInput = z.infer<typeof shippingSchema>;

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1, 'Your cart is empty'),
  shipping: shippingSchema,
  paymentMethod: z.enum(['COD', 'CARD']),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------
export const messageSchema = z.object({
  name: z.string().min(2, 'Name is required').max(80),
  email: z.string().email('Enter a valid email'),
  subject: z.string().min(2, 'Subject is required').max(120),
  body: z.string().min(10, 'Message must be at least 10 characters').max(2000),
});
export type MessageInput = z.infer<typeof messageSchema>;

export const messagePatchSchema = z.object({
  status: z.enum(['UNREAD', 'READ', 'REPLIED']).optional(),
  reply: z.string().min(1).max(2000).optional(),
});

// ---------------------------------------------------------------------------
// Live chat
// ---------------------------------------------------------------------------
// One schema for both starting and continuing a conversation. name/email are
// only required for a guest's very first message; the route enforces that.
export const chatPostSchema = z.object({
  conversationId: z.string().optional(),
  name: z.string().min(2, 'Please enter your name').max(80).optional(),
  email: z.string().email('Enter a valid email').optional(),
  body: z.string().min(1, 'Message cannot be empty').max(2000),
});
export type ChatPostInput = z.infer<typeof chatPostSchema>;

export const chatReplySchema = z.object({
  body: z.string().min(1, 'Reply cannot be empty').max(2000),
});

// ---------------------------------------------------------------------------
// Admin: product & category CRUD
// ---------------------------------------------------------------------------
export const adminProductSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(10).max(4000),
  price: z.number().min(0),
  salePrice: z.number().min(0).nullable().optional(),
  images: z.array(z.string().url('Each image must be a valid URL')).min(1, 'At least one image is required').max(8),
  sizes: z.array(z.string().min(1)).min(1, 'At least one size is required'),
  colors: z.array(z.string().min(1)).min(1, 'At least one color is required'),
  stock: z.number().int().min(0),
  featured: z.boolean().default(false),
  categoryId: z.string().min(1, 'Category is required'),
});
export type AdminProductInput = z.infer<typeof adminProductSchema>;

export const adminProductUpdateSchema = adminProductSchema.partial();

export const adminCategorySchema = z.object({
  name: z.string().min(2).max(80),
  image: z.string().url('Image must be a valid URL'),
});
export const adminCategoryUpdateSchema = adminCategorySchema.partial();

export const orderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});
