/**
 * Repository: Products
 * Description: Low-level database operations for the products table using Drizzle ORM.
 */

import { db } from '@/db/client';
import { products } from '@/db/schema';
import { eq, count } from 'drizzle-orm';

export class ProductRepository {
  async count(whereClause?: any) {
    const [countResult] = await db
      .select({ total: count() })
      .from(products)
      .where(whereClause);
    return countResult ? Number(countResult.total) : 0;
  }

  async findPaginated(limit: number, offset: number, whereClause?: any) {
    return db
      .select()
      .from(products)
      .where(whereClause)
      .limit(limit)
      .offset(offset);
  }

  async findById(id: number) {
    const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return product || null;
  }

  async create(data: {
    name: string;
    description?: string | null;
    price: string;
    stock: number;
    categoryId: number;
    userId: number;
  }) {
    const [insertResult] = await db.insert(products).values(data);
    return insertResult.insertId;
  }

  async update(id: number, data: Partial<{
    name: string;
    description: string | null;
    price: string;
    stock: number;
    categoryId: number;
    userId: number;
  }>) {
    await db.update(products).set(data).where(eq(products.id, id));
  }

  async delete(id: number) {
    await db.delete(products).where(eq(products.id, id));
  }
}
