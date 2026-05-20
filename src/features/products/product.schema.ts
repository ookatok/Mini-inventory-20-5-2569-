/**
 * Schemas: Products
 * Description: Input validation schemas for products and query parsing.
 */

import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  stock: z.number().int().min(0, 'Stock must be 0 or more'),
  categoryId: z.number().int().positive('Category ID must be a positive integer'),
  userId: z.number().int().positive().optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  categoryId: z.number().int().positive().optional(),
  userId: z.number().int().positive().optional(),
});

export const getProductsQuerySchema = z.object({
  page: z.preprocess((val) => parseInt(val as string || '1', 10), z.number().int().min(1)).default(1),
  limit: z.preprocess((val) => parseInt(val as string || '10', 10), z.number().int().min(1)).default(10),
  search: z.string().optional(),
  categoryId: z.preprocess((val) => val ? parseInt(val as string, 10) : undefined, z.number().int().positive().optional()),
});
