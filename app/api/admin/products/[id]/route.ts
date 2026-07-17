import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { adminProductUpdateSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeProduct, slugify } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { category: true },
    });
    if (!product) return errorResponse('Product not found', 404, 'NOT_FOUND');
    return jsonResponse({ product: serializeProduct(product) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const input = adminProductUpdateSchema.parse(await req.json());

    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) return errorResponse('Product not found', 404, 'NOT_FOUND');

    if (input.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
      if (!category) return errorResponse('Category not found', 400, 'INVALID_CATEGORY');
    }

    const data: Prisma.ProductUpdateInput = {};
    if (input.name !== undefined) {
      data.name = input.name;
      if (input.name !== existing.name) data.slug = slugify(input.name);
    }
    if (input.description !== undefined) data.description = input.description;
    if (input.price !== undefined) data.price = new Prisma.Decimal(input.price);
    if (input.salePrice !== undefined) {
      data.salePrice = input.salePrice != null ? new Prisma.Decimal(input.salePrice) : null;
    }
    if (input.images !== undefined) data.images = input.images;
    if (input.sizes !== undefined) data.sizes = input.sizes;
    if (input.colors !== undefined) data.colors = input.colors;
    if (input.stock !== undefined) data.stock = input.stock;
    if (input.featured !== undefined) data.featured = input.featured;
    if (input.categoryId !== undefined) {
      data.category = { connect: { id: input.categoryId } };
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data,
      include: { category: true },
    });

    return jsonResponse({ product: serializeProduct(product) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) return errorResponse('Product not found', 404, 'NOT_FOUND');

    // Guard against deleting a product referenced by existing orders.
    const orderRefs = await prisma.orderItem.count({ where: { productId: params.id } });
    if (orderRefs > 0) {
      return errorResponse(
        'This product appears in existing orders and cannot be deleted. Set its stock to 0 instead.',
        409,
        'PRODUCT_IN_USE',
      );
    }

    await prisma.cartItem.deleteMany({ where: { productId: params.id } });
    await prisma.product.delete({ where: { id: params.id } });
    return jsonResponse({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
