import { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { productQuerySchema } from '@/lib/validations';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeProduct } from '@/lib/utils';
import type { ProductListResponse } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams.entries());
    const q = productQuerySchema.parse(params);

    const where: Prisma.ProductWhereInput = {};

    if (q.category) {
      where.category = { slug: q.category };
    }
    if (q.size) {
      where.sizes = { has: q.size };
    }
    if (q.color) {
      where.colors = { has: q.color };
    }
    if (q.featured !== undefined) {
      where.featured = q.featured;
    }
    if (q.inStock) {
      where.stock = { gt: 0 };
    }
    if (q.onSale) {
      where.salePrice = { not: null };
    }
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      where.price = {};
      if (q.minPrice !== undefined) where.price.gte = q.minPrice;
      if (q.maxPrice !== undefined) where.price.lte = q.maxPrice;
    }
    if (q.search) {
      where.OR = [
        { name: { contains: q.search, mode: 'insensitive' } },
        { description: { contains: q.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      q.sort === 'price-asc'
        ? { price: 'asc' }
        : q.sort === 'price-desc'
          ? { price: 'desc' }
          : q.sort === 'name-asc'
            ? { name: 'asc' }
            : { createdAt: 'desc' };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        include: { category: true },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
    ]);

    const response: ProductListResponse = {
      products: products.map(serializeProduct),
      total,
      page: q.page,
      pageSize: q.pageSize,
      totalPages: Math.max(1, Math.ceil(total / q.pageSize)),
    };

    return jsonResponse(response);
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
