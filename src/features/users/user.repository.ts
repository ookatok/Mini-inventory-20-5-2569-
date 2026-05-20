/**
 * Repository: Users
 * Description: Low-level database operations for the users table using Drizzle ORM.
 */

import { db } from '@/db/client';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export class UserRepository {
  async findAll() {
    return db.select().from(users);
  }

  async findById(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user || null;
  }

  async findByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user || null;
  }

  async findFirst() {
    const [user] = await db.select().from(users).limit(1);
    return user || null;
  }

  async create(data: { name: string; email: string; role: 'admin' | 'user' }) {
    const [insertResult] = await db.insert(users).values(data);
    return insertResult.insertId;
  }

  async update(id: number, data: Partial<{ name: string; email: string; role: 'admin' | 'user' }>) {
    await db.update(users).set(data).where(eq(users.id, id));
  }

  async delete(id: number) {
    await db.delete(users).where(eq(users.id, id));
  }
}
