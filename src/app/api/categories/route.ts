/**
 * API Handler: Categories Route
 * Description: ตัวควบคุม Endpoint สำหรับการดึงข้อมูลทั้งหมดและการสร้างหมวดหมู่สินค้า
 * Path: /api/categories
 */

import { NextRequest } from 'next/server';
import { CategoryService } from '@/features/categories/category.service';
import { createCategorySchema } from '@/features/categories/category.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';

// เรียกใช้งาน Service ของ Categories ที่รวม Business Logic เอาไว้
const categoryService = new CategoryService();

/**
 * GET /api/categories
 * ดึงรายการข้อมูลหมวดหมู่สินค้าทั้งหมดส่งกลับไปแบบเป็นสแตนดาร์ด
 */
export async function GET() {
  try {
    const list = await categoryService.getAllCategories();
    return ApiResponse.success(list); // ส่งกลับในรูปแบบ {"success": true, "data": [...]}
  } catch (error) {
    return ApiResponse.error(error); // ส่งกลับกรณีเกิดข้อผิดพลาด {"success": false, "message": "..."}
  }
}

/**
 * POST /api/categories
 * รับข้อมูล JSON เพื่อสร้างหมวดหมู่สินค้าใหม่พร้อม Zod validation
 */
export async function POST(request: NextRequest) {
  try {
    let body;
    try {
      body = await request.json(); // อ่านข้อมูล JSON จาก Request Body
    } catch {
      return ApiResponse.error(new Error('Invalid JSON payload'));
    }

    // 1. ตรวจสอบความถูกต้องของโครงสร้างชื่อหมวดหมู่ผ่าน Zod Schema
    const validated = validate(createCategorySchema, body);
    
    // 2. เรียก Service เพื่อบันทึกข้อมูลลงฐานข้อมูล
    const newCategory = await categoryService.createCategory(validated.name);
    
    // 3. ส่งข้อมูลหมวดหมู่สินค้าตัวใหม่กลับไปพร้อม HTTP Status 201 Created
    return ApiResponse.success(newCategory, 201);
  } catch (error) {
    return ApiResponse.error(error);
  }
}
