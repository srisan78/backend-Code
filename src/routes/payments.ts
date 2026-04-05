import { Router } from 'express';
import { prisma } from '../db/client';
import { authenticateJWT, AuthRequest } from '../core/security';

const router = Router();

router.use(authenticateJWT);

// Simulate payment
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { orderId, amount } = req.body;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.totalAmount !== amount) {
      return res.status(400).json({ error: 'Amount mismatch' });
    }

    // Mock payment logic (80% success rate)
    const isSuccess = Math.random() > 0.2;
    const status = isSuccess ? 'Success' : 'Failed';
    const transactionId = isSuccess ? `TXN-${Date.now()}` : null;

    const payment = await prisma.payment.create({
      data: {
        orderId,
        amount,
        status,
        transactionId,
      }
    });

    if (isSuccess) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: 'Confirmed' }
      });
    }

    res.status(201).json(payment);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
