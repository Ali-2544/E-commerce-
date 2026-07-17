import { prisma } from './prisma';
import { serializeProduct, serializeCategory, serializeOrder, serializeProfile } from './utils';
import type { ProductDTO, CategoryDTO, OrderDTO, ProfileDTO } from './types';

export async function getProfile(userId: string): Promise<ProfileDTO | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user ? serializeProfile(user) : null;
}

// Fetch an order for the confirmation / detail page. Guest orders (no userId)
// are readable by anyone holding the unguessable order id; registered orders
// are restricted to their owner (or an admin).
export async function getOrderForViewer(
  id: string,
  viewer: { id: string; role: string } | null,
): Promise<OrderDTO | null> {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) return null;
  if (order.userId) {
    const allowed = viewer && (viewer.id === order.userId || viewer.role === 'ADMIN');
    if (!allowed) return null;
  }
  return serializeOrder(order);
}

export async function getUserOrders(userId: string): Promise<OrderDTO[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return orders.map(serializeOrder);
}

// Server-side data access for React Server Components. All Prisma access for
// the storefront lives here (and in the API routes), never in components.

export async function getCategories(): Promise<CategoryDTO[]> {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
  return categories.map(serializeCategory);
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { featured: true },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  return products.map(serializeProduct);
}

export async function getNewArrivals(limit = 8): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  return products.map(serializeProduct);
}

export async function getProductBySlug(
  slug: string,
): Promise<{ product: ProductDTO; related: ProductDTO[] } | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product) return null;

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, NOT: { id: product.id } },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  return { product: serializeProduct(product), related: related.map(serializeProduct) };
}

export async function getCategoryBySlug(slug: string): Promise<CategoryDTO | null> {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  return category ? serializeCategory(category) : null;
}

// All distinct sizes/colors across the catalog — powers the shop filters.
export async function getFilterFacets(): Promise<{ sizes: string[]; colors: string[] }> {
  const products = await prisma.product.findMany({ select: { sizes: true, colors: true } });
  const sizes = new Set<string>();
  const colors = new Set<string>();
  for (const p of products) {
    p.sizes.forEach((s) => sizes.add(s));
    p.colors.forEach((c) => colors.add(c));
  }
  return {
    sizes: Array.from(sizes),
    colors: Array.from(colors).sort(),
  };
}
