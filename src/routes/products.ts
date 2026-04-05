import { Router } from 'express';
import { prisma } from '../db/client';
import { authenticateJWT, requireAdmin } from '../core/security';
import { ProductSchema } from '../schemas';

const router = Router();

// List all products (with optional pagination and filtering)
router.get('/', async (req, res) => {
  const { category, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
  
  const where: any = {};
  if (category) where.category = String(category);
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);

  const products = await prisma.product.findMany({
    where,
    skip,
    take: Number(limit),
  });

  const total = await prisma.product.count({ where });

  res.json({
    data: products,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// Add product (Admin only)
router.post('/', authenticateJWT, requireAdmin, async (req, res) => {
  try {
    const data = ProductSchema.parse(req.body);
    const product = await prisma.product.create({ data });
    res.status(201).json(product);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Update product (Admin only)
router.put('/:id', authenticateJWT, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = ProductSchema.partial().parse(req.body);
    const product = await prisma.product.update({
      where: { id },
      data,
    });
    res.json(product);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Delete product (Admin only)
router.delete('/:id', authenticateJWT, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
