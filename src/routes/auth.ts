import { Router } from 'express';
import { prisma } from '../db/client';
import { hashPassword, verifyPassword, generateToken } from '../core/security';
import { UserRegisterSchema, UserLoginSchema } from '../schemas';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const data = UserRegisterSchema.parse(req.body);
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const data = UserLoginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });

    if (!user || !(await verifyPassword(data.password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id, user.role);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

export default router;
