import { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { Prisma as PrismaNS } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { adminProductSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeProduct, slugify } from '@/lib/utils';

// GET /api/admin/products — paginated list with search.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const search = sp.get('search')?.trim();
    const page = Math.max(1, Number(sp.get('page') ?? 1) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(sp.get('pageSize') ?? 20) || 20));

    const where: Prisma.ProductWhereInput = search
      ? { name: { contains: search, mode: 'insensitive' } }
      : {};

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return jsonResponse({
      products: products.map(serializeProduct),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

// POST /api/admin/products — create a product.
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const input = adminProductSchema.parse(await req.json());

    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) return errorResponse('Category not found', 400, 'INVALID_CATEGORY');

    let slug = slugify(input.name);
    const clash = await prisma.product.findUnique({ where: { slug } });
    if (clash) slug = `${slug}-${Date.now().toString(36)}`;

    const product = await prisma.product.create({
      data: {
        name: input.name,
        slug,
        description: input.description,
        price: new PrismaNS.Decimal(input.price),
        salePrice: input.salePrice != null ? new PrismaNS.Decimal(input.salePrice) : null,
        images: input.images,
        sizes: input.sizes,
        colors: input.colors,
        stock: input.stock,
        featured: input.featured,
        categoryId: input.categoryId,
      },
      include: { category: true },
    });

    return jsonResponse({ product: serializeProduct(product) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
