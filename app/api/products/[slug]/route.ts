import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeProduct } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: params.slug },
      include: { category: true },
    });

    if (!product) {
      return errorResponse('Product not found', 404, 'NOT_FOUND');
    }

    // Related products from the same category (excluding this one).
    const related = await prisma.product.findMany({
      where: { categoryId: product.categoryId, NOT: { id: product.id } },
      include: { category: true },
      take: 4,
      orderBy: { createdAt: 'desc' },
    });

    return jsonResponse({
      product: serializeProduct(product),
      related: related.map(serializeProduct),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
