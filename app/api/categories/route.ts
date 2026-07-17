import { prisma } from '@/lib/prisma';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeCategory } from '@/lib/utils';

// Always read from the database — categories are editable in the admin panel,
// so this response must never be baked in at build time.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return jsonResponse({ categories: categories.map(serializeCategory) });
  } catch (err) {
    return handleApiError(err);
  }
}
