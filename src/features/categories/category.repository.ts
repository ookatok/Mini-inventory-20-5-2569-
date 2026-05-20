/**
 * Repository: Categories
 * Description: Low-level database operations for the categories table using Drizzle ORM.
 */

import { db } from '@/db/client';
import { categories } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class CategoryRepository {
  async findAll() {
    return db.select().from(categories);
  }

  async findById(id: number) {
    const [category] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return category || null;
  }

  async create(name: string) {
    const [insertResult] = await db.insert(categories).values({ name });
    return insertResult.insertId;
  }

  async update(id: number, name: string) {
    await db.update(categories).set({ name }).where(eq(categories.id, id));
  }

  async delete(id: number) {
    await db.delete(categories).where(eq(categories.id, id));
  }
}
