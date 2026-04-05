import { Router } from 'express';
import { prisma } from '../db/client';
import { authenticateJWT, AuthRequest } from '../core/security';
import { SubscriptionSchema } from '../schemas';

const router = Router();

router.use(authenticateJWT);

// Get user subscriptions
router.get('/', async (req: AuthRequest, res) => {
  const subscriptions = await prisma.subscription.findMany({
    where: { userId: req.user!.userId },
    include: { product: true },
  });
  res.json(subscriptions);
});

// Create subscription
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = SubscriptionSchema.parse(req.body);
    const subscription = await prisma.subscription.create({
      data: {
        ...data,
        userId: req.user!.userId,
        status: 'active',
      },
      include: { product: true },
    });
    res.status(201).json(subscription);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Update subscription (pause/resume/modify)
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { status, quantityPerDay, deliveryTime } = req.body;
    
    // Verify ownership
    const existing = await prisma.subscription.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const subscription = await prisma.subscription.update({
      where: { id },
      data: { status, quantityPerDay, deliveryTime },
    });
    res.json(subscription);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
