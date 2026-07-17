import { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { adminCategoryUpdateSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeCategory, slugify } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const input = adminCategoryUpdateSchema.parse(await req.json());

    const existing = await prisma.category.findUnique({ where: { id: params.id } });
    if (!existing) return errorResponse('Category not found', 404, 'NOT_FOUND');

    const data: Prisma.CategoryUpdateInput = {};
    if (input.name !== undefined) {
      data.name = input.name;
      const newSlug = slugify(input.name);
      if (newSlug !== existing.slug) {
        const clash = await prisma.category.findUnique({ where: { slug: newSlug } });
        if (clash && clash.id !== params.id) {
          return errorResponse('A category with this name already exists', 409, 'SLUG_TAKEN');
        }
        data.slug = newSlug;
      }
    }
    if (input.image !== undefined) data.image = input.image;

    const category = await prisma.category.update({
      where: { id: params.id },
      data,
      include: { _count: { select: { products: true } } },
    });
    return jsonResponse({ category: serializeCategory(category) });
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
    const count = await prisma.product.count({ where: { categoryId: params.id } });
    if (count > 0) {
      return errorResponse(
        `This category still has ${count} product(s). Move or delete them first.`,
        409,
        'CATEGORY_NOT_EMPTY',
      );
    }
    await prisma.category.delete({ where: { id: params.id } });
    return jsonResponse({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
