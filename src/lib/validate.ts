/**
 * Helper utility to validate data schemas using Zod.
 * Description: ฟังก์ชันอำนวยความสะดวกในการตรวจสอบรูปแบบและความถูกต้องของข้อมูลนำเข้าผ่าน Zod Schema
 */

import { z } from 'zod';
import { ValidationError } from './errors';

/**
 * ตรวจสอบความถูกต้องของข้อมูล (Data) เทียบกับ Zod Schema ที่กำหนด
 * @param schema คลาส Zod Schema สำหรับตรวจสอบโครงสร้างข้อมูล
 * @param data ข้อมูลที่นำมาให้ตรวจสอบ
 * @throws ValidationError หากข้อมูลไม่สอดคล้องกับ Schema เพื่อส่งกลับ 400 Bad Request
 */
export function validate<T>(schema: z.Schema<T>, data: any): T {
  const result = schema.safeParse(data);
  
  if (!result.success) {
    // แปลงออบเจกต์รายละเอียดข้อผิดพลาดของ Zod ให้อยู่ในรูปที่เข้าใจง่าย และขว้างเป็น ValidationError 400
    throw new ValidationError(
      'Validation failed',
      result.error.flatten().fieldErrors
    );
  }
  
  return result.data; // ส่งกลับข้อมูลที่ผ่านการกรองและทำความสะอาดแล้ว
}
