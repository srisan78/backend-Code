import { Router } from 'express';
import { prisma } from '../db/client';
import { authenticateJWT, AuthRequest } from '../core/security';
import { AddressSchema } from '../schemas';

const router = Router();

router.use(authenticateJWT);

// Get user addresses
router.get('/', async (req: AuthRequest, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user!.userId },
  });
  res.json(addresses);
});

// Add address
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = AddressSchema.parse(req.body);
    
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.userId },
        data: { isDefault: false }
      });
    }

    const address = await prisma.address.create({
      data: {
        ...data,
        userId: req.user!.userId,
      }
    });
    res.status(201).json(address);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Update address
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const data = AddressSchema.partial().parse(req.body);

    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Address not found' });
    }

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.userId },
        data: { isDefault: false }
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data,
    });
    res.json(address);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Delete address
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Address not found' });
    }

    await prisma.address.delete({ where: { id } });
    res.json({ message: 'Address deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
