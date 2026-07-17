import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { cartItemInputSchema, cartPatchSchema, cartDeleteSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { effectivePrice } from '@/lib/constants';
import type { CartItemDTO } from '@/lib/types';

type CartRow = Awaited<ReturnType<typeof loadCart>>[number];

async function loadCart(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: 'asc' },
  });
}

function toDTO(row: CartRow): CartItemDTO {
  const price = effectivePrice(Number(row.product.price), row.product.salePrice != null ? Number(row.product.salePrice) : null);
  return {
    id: row.id,
    productId: row.productId,
    name: row.product.name,
    slug: row.product.slug,
    image: row.product.images[0] ?? '',
    price,
    size: row.size,
    color: row.color,
    quantity: row.quantity,
    stock: row.product.stock,
  };
}

// GET /api/cart — the current user's persisted cart.
export async function GET() {
  try {
    const user = await requireUser();
    const rows = await loadCart(user.id);
    return jsonResponse({ items: rows.map(toDTO) });
  } catch (err) {
    return handleApiError(err);
  }
}

// POST /api/cart — add (or increment) a variant.
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const input = cartItemInputSchema.parse(await req.json());

    const product = await prisma.product.findUnique({ where: { id: input.productId } });
    if (!product) return errorResponse('Product not found', 404, 'NOT_FOUND');

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId_size_color: {
          userId: user.id,
          productId: input.productId,
          size: input.size,
          color: input.color,
        },
      },
    });

    const desiredQty = (existing?.quantity ?? 0) + input.quantity;
    if (desiredQty > product.stock) {
      return errorResponse('Not enough stock available', 409, 'INSUFFICIENT_STOCK');
    }

    await prisma.cartItem.upsert({
      where: {
        userId_productId_size_color: {
          userId: user.id,
          productId: input.productId,
          size: input.size,
          color: input.color,
        },
      },
      update: { quantity: desiredQty },
      create: {
        userId: user.id,
        productId: input.productId,
        size: input.size,
        color: input.color,
        quantity: input.quantity,
      },
    });

    const rows = await loadCart(user.id);
    return jsonResponse({ items: rows.map(toDTO) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// PATCH /api/cart — set the quantity of a specific line.
export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const { id, quantity } = cartPatchSchema.parse(await req.json());

    const item = await prisma.cartItem.findUnique({ where: { id }, include: { product: true } });
    if (!item || item.userId !== user.id) {
      return errorResponse('Cart item not found', 404, 'NOT_FOUND');
    }
    if (quantity > item.product.stock) {
      return errorResponse('Not enough stock available', 409, 'INSUFFICIENT_STOCK');
    }

    await prisma.cartItem.update({ where: { id }, data: { quantity } });
    const rows = await loadCart(user.id);
    return jsonResponse({ items: rows.map(toDTO) });
  } catch (err) {
    return handleApiError(err);
  }
}

// DELETE /api/cart — remove a specific line.
export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    const { id } = cartDeleteSchema.parse(await req.json());

    const item = await prisma.cartItem.findUnique({ where: { id } });
    if (!item || item.userId !== user.id) {
      return errorResponse('Cart item not found', 404, 'NOT_FOUND');
    }

    await prisma.cartItem.delete({ where: { id } });
    const rows = await loadCart(user.id);
    return jsonResponse({ items: rows.map(toDTO) });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
