import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { adminCategorySchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeCategory, slugify } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return jsonResponse({ categories: categories.map(serializeCategory) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const input = adminCategorySchema.parse(await req.json());

    let slug = slugify(input.name);
    const clash = await prisma.category.findUnique({ where: { slug } });
    if (clash) return errorResponse('A category with this name already exists', 409, 'SLUG_TAKEN');

    const category = await prisma.category.create({
      data: { name: input.name, slug, image: input.image },
      include: { _count: { select: { products: true } } },
    });
    return jsonResponse({ category: serializeCategory(category) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
