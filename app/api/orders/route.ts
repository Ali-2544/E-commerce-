import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { createOrderSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse, HttpError } from '@/lib/api';
import { computeShipping, effectivePrice } from '@/lib/constants';
import { serializeOrder } from '@/lib/utils';

// POST /api/orders — create an order. Validates stock and decrements it inside a
// single transaction so concurrent checkouts cannot oversell.
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const input = createOrderSchema.parse(await req.json());

    const order = await prisma.$transaction(async (tx) => {
      const productIds = input.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      const byId = new Map(products.map((p) => [p.id, p]));

      let subtotal = 0;
      const orderItemsData = [];

      // Aggregate requested quantity per product across all variants.
      const requestedByProduct = new Map<string, number>();
      for (const item of input.items) {
        requestedByProduct.set(
          item.productId,
          (requestedByProduct.get(item.productId) ?? 0) + item.quantity,
        );
      }

      for (const item of input.items) {
        const product = byId.get(item.productId);
        if (!product) {
          throw new HttpError(`A product in your cart no longer exists`, 409, 'PRODUCT_GONE');
        }
        const totalRequested = requestedByProduct.get(product.id) ?? 0;
        if (totalRequested > product.stock) {
          throw new HttpError(
            `"${product.name}" only has ${product.stock} in stock`,
            409,
            'INSUFFICIENT_STOCK',
          );
        }

        const unit = effectivePrice(
          Number(product.price),
          product.salePrice != null ? Number(product.salePrice) : null,
        );
        subtotal += unit * item.quantity;

        orderItemsData.push({
          productId: product.id,
          name: product.name,
          price: new Prisma.Decimal(unit),
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        });
      }

      // Decrement stock per product.
      for (const [productId, qty] of requestedByProduct) {
        await tx.product.update({
          where: { id: productId },
          data: { stock: { decrement: qty } },
        });
      }

      const shippingCost = computeShipping(subtotal);
      const total = subtotal + shippingCost;

      const created = await tx.order.create({
        data: {
          userId: user?.id ?? null,
          guestEmail: user ? null : input.shipping.email.toLowerCase(),
          status: 'PENDING',
          shippingName: input.shipping.name,
          shippingEmail: input.shipping.email.toLowerCase(),
          shippingPhone: input.shipping.phone,
          shippingAddress: input.shipping.address,
          shippingCity: input.shipping.city,
          shippingState: input.shipping.state,
          shippingZip: input.shipping.zip,
          shippingCountry: input.shipping.country,
          subtotal: new Prisma.Decimal(subtotal),
          shippingCost: new Prisma.Decimal(shippingCost),
          total: new Prisma.Decimal(total),
          paymentMethod: input.paymentMethod,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      // Clear the user's persisted cart after a successful order.
      if (user) {
        await tx.cartItem.deleteMany({ where: { userId: user.id } });
      }

      return created;
    });

    return jsonResponse({ order: serializeOrder(order) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// GET /api/orders — the current user's own order history.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return errorResponse('You must be signed in', 401, 'UNAUTHENTICATED');

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    return jsonResponse({ orders: orders.map(serializeOrder) });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
