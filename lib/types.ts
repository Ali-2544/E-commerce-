import type {
  Role,
  OrderStatus,
  PaymentMethod,
  MessageStatus,
  ChatSender,
  ConversationStatus,
} from '@prisma/client';

// Product as serialized for the client (Decimals -> numbers, Dates -> strings).
export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  featured: boolean;
  categoryId: string;
  category?: CategoryDTO;
  createdAt: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  image: string;
  productCount?: number;
}

export interface ProductListResponse {
  products: ProductDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  stock: number;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderDTO {
  id: string;
  userId: string | null;
  guestEmail: string | null;
  status: OrderStatus;
  shippingName: string;
  shippingEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  items: OrderItemDTO[];
}

export interface MessageDTO {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  reply: string | null;
  createdAt: string;
}

export interface ProfileDTO {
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
  createdAt: string;
}

export interface ChatMessageDTO {
  id: string;
  sender: ChatSender;
  body: string;
  createdAt: string;
}

export interface ConversationDTO {
  id: string;
  userId: string | null;
  displayName: string;
  guestEmail: string | null;
  status: ConversationStatus;
  createdAt: string;
  lastMessageAt: string;
  messages: ChatMessageDTO[];
  // Set on the admin list view — count of unread customer messages.
  unreadFromCustomer?: number;
  lastMessagePreview?: string;
}

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  unreadMessages: number;
  unreadChats: number;
  totalProducts: number;
  lowStockProducts: ProductDTO[];
  recentOrders: OrderDTO[];
}

export type { Role, OrderStatus, PaymentMethod, MessageStatus, ChatSender, ConversationStatus };
