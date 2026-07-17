import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { cartMergeSchema, cartItemInputSchema } from '@/lib/validations';
import { handleApiError, jsonResponse } from '@/lib/api';
import { effectivePrice } from '@/lib/constants';
import type { CartItemDTO } from '@/lib/types';
import { z } from 'zod';

type GuestItem = z.infer<typeof cartItemInputSchema>;

// POST /api/cart/merge — fold a guest cart into the user's persisted cart.
// Quantities are summed and clamped to available stock. Called right after login.
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { items } = cartMergeSchema.parse(await req.json());

    if (items.length > 0) {
      const productIds = Array.from(new Set(items.map((i: GuestItem) => i.productId)));
      const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
      const stockById = new Map(products.map((p) => [p.id, p.stock]));

      for (const item of items) {
        const stock = stockById.get(item.productId);
        if (stock === undefined) continue; // product no longer exists

        const existing = await prisma.cartItem.findUnique({
          where: {
            userId_productId_size_color: {
              userId: user.id,
              productId: item.productId,
              size: item.size,
              color: item.color,
            },
          },
        });

        const merged = Math.min((existing?.quantity ?? 0) + item.quantity, stock);
        if (merged <= 0) continue;

        await prisma.cartItem.upsert({
          where: {
            userId_productId_size_color: {
              userId: user.id,
              productId: item.productId,
              size: item.size,
              color: item.color,
            },
          },
          update: { quantity: merged },
          create: {
            userId: user.id,
            productId: item.productId,
            size: item.size,
            color: item.color,
            quantity: merged,
          },
        });
      }
    }

    const rows = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true },
      orderBy: { createdAt: 'asc' },
    });

    const dtos: CartItemDTO[] = rows.map((row) => ({
      id: row.id,
      productId: row.productId,
      name: row.product.name,
      slug: row.product.slug,
      image: row.product.images[0] ?? '',
      price: effectivePrice(
        Number(row.product.price),
        row.product.salePrice != null ? Number(row.product.salePrice) : null,
      ),
      size: row.size,
      color: row.color,
      quantity: row.quantity,
      stock: row.product.stock,
    }));

    return jsonResponse({ items: dtos });
  } catch (err) {
    return handleApiError(err);
  }
}
