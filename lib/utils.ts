import type { Prisma, MessageStatus, Role } from '@prisma/client';
import type {
  ProductDTO,
  CategoryDTO,
  OrderDTO,
  MessageDTO,
  ProfileDTO,
  ChatMessageDTO,
  ConversationDTO,
} from './types';

// Tailwind class merge helper (lightweight, no external dep).
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Turn a cuid into a short, human-friendly order number.
export function orderNumber(id: string): string {
  return `ATL-${id.slice(-8).toUpperCase()}`;
}

const toNumber = (d: Prisma.Decimal | number): number =>
  typeof d === 'number' ? d : Number(d);

// ---- Prisma model -> DTO serializers (Decimal/Date safe) -------------------

type ProductWithCategory = Prisma.ProductGetPayload<{ include: { category: true } }>;
type ProductMaybeCategory = Prisma.ProductGetPayload<object> & {
  category?: { id: string; name: string; slug: string; image: string } | null;
};

export function serializeProduct(p: ProductMaybeCategory): ProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: toNumber(p.price),
    salePrice: p.salePrice != null ? toNumber(p.salePrice) : null,
    images: p.images,
    sizes: p.sizes,
    colors: p.colors,
    stock: p.stock,
    featured: p.featured,
    categoryId: p.categoryId,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
          image: p.category.image,
        }
      : undefined,
    createdAt: p.createdAt.toISOString(),
  };
}

export function serializeCategory(
  c: { id: string; name: string; slug: string; image: string; _count?: { products: number } },
): CategoryDTO {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    productCount: c._count?.products,
  };
}

type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

export function serializeOrder(o: OrderWithItems): OrderDTO {
  return {
    id: o.id,
    userId: o.userId,
    guestEmail: o.guestEmail,
    status: o.status,
    shippingName: o.shippingName,
    shippingEmail: o.shippingEmail,
    shippingPhone: o.shippingPhone,
    shippingAddress: o.shippingAddress,
    shippingCity: o.shippingCity,
    shippingState: o.shippingState,
    shippingZip: o.shippingZip,
    shippingCountry: o.shippingCountry,
    subtotal: toNumber(o.subtotal),
    shippingCost: toNumber(o.shippingCost),
    total: toNumber(o.total),
    paymentMethod: o.paymentMethod,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      name: i.name,
      price: toNumber(i.price),
      size: i.size,
      color: i.color,
      quantity: i.quantity,
    })),
  };
}

export function serializeProfile(u: {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  country: string | null;
  createdAt: Date;
}): ProfileDTO {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    address: u.address,
    city: u.city,
    state: u.state,
    zip: u.zip,
    country: u.country,
    createdAt: u.createdAt.toISOString(),
  };
}

export function serializeMessage(m: {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  reply: string | null;
  createdAt: Date;
}): MessageDTO {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    body: m.body,
    status: m.status,
    reply: m.reply,
    createdAt: m.createdAt.toISOString(),
  };
}

type ChatMessageRow = Prisma.ChatMessageGetPayload<object>;
type ConversationRow = Prisma.ConversationGetPayload<{ include: { messages: true } }>;

export function serializeChatMessage(m: ChatMessageRow): ChatMessageDTO {
  return {
    id: m.id,
    sender: m.sender,
    body: m.body,
    createdAt: m.createdAt.toISOString(),
  };
}

// A human label for the conversation's customer side — the registered user's
// name is filled in by the caller (it needs a join), so guests fall back here.
export function serializeConversation(
  c: ConversationRow,
  opts?: { displayName?: string; unreadFromCustomer?: number },
): ConversationDTO {
  const messages = [...c.messages].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );
  const last = messages[messages.length - 1];
  return {
    id: c.id,
    userId: c.userId,
    displayName: opts?.displayName ?? c.guestName ?? 'Guest',
    guestEmail: c.guestEmail,
    status: c.status,
    createdAt: c.createdAt.toISOString(),
    lastMessageAt: c.lastMessageAt.toISOString(),
    messages: messages.map(serializeChatMessage),
    unreadFromCustomer: opts?.unreadFromCustomer,
    lastMessagePreview: last ? last.body.slice(0, 80) : undefined,
  };
}

// Explicitly reference the wide type so unused-import lint stays quiet while
// keeping the payload types available for callers.
export type { ProductWithCategory };
