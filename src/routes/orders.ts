import { Router } from 'express';
import { prisma } from '../db/client';
import { authenticateJWT, AuthRequest, requireAdmin } from '../core/security';
import { OrderSchema } from '../schemas';

const router = Router();

router.use(authenticateJWT);

// Get user orders
router.get('/', async (req: AuthRequest, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.userId },
    include: { items: { include: { product: true } }, payment: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(orders);
});

// Place one-time order
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = OrderSchema.parse(req.body);
    
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of data.items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        return res.status(404).json({ error: `Product ${item.productId} not found` });
      }
      if (product.quantity < item.quantity) {
        return res.status(400).json({ error: `Insufficient quantity for product ${product.name}` });
      }
      
      const price = product.price * item.quantity;
      totalAmount += price;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: req.user!.userId,
          status: 'Pending',
          totalAmount,
          items: {
            create: orderItemsData,
          }
        },
        include: { items: true }
      });

      // Update product quantities
      for (const item of orderItemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { quantity: { decrement: item.quantity } }
        });
      }

      return newOrder;
    });

    res.status(201).json(order);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Update order status (Admin only)
router.put('/:id/status', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    
    if (!['Pending', 'Confirmed', 'Delivered', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    res.json(order);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
