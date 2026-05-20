import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

// สร้าง connection pool เพื่อประสิทธิภาพที่ดีในการจัดการ connection กับ MariaDB
const poolConnection = mysql.createPool({
  uri: process.env.DATABASE_URL,
});

export const db = drizzle(poolConnection);