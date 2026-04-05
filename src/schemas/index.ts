import { z } from 'zod';

export const UserRegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional(),
  role: z.enum(['user', 'admin']).optional(),
});

export const UserLoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const ProductSchema = z.object({
  name: z.string(),
  description: z.string(),
  price: z.number().positive(),
  quantity: z.number().positive(),
  unit: z.enum(['litre', 'kg', 'packet']),
  category: z.enum(['Milk', 'Curd', 'Butter', 'Paneer']),
  availability: z.boolean().optional(),
});

export const SubscriptionSchema = z.object({
  productId: z.number().int().positive(),
  quantityPerDay: z.number().positive(),
  deliveryTime: z.enum(['morning', 'evening']),
});

export const OrderSchema = z.object({
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().positive(),
  })).min(1),
});

export const AddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  isDefault: z.boolean().optional(),
});
