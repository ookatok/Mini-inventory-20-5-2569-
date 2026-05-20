/**
 * API Handler: Category By ID Route
 * Description: ตัวควบคุม Endpoint ดำเนินการระดับระบุรหัสหมวดหมู่ (ดึงรายละเอียด, แก้ไข, ลบ)
 * Path: /api/categories/:id
 */

import { CategoryService } from '@/features/categories/category.service';
import { updateCategorySchema } from '@/features/categories/category.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';
import { ValidationError } from '@/lib/errors';

const categoryService = new CategoryService();

/**
 * ฟังก์ชันช่วยแปลงและตรวจสอบ ID ที่รับมาจาก Path Parameter
 */
function getCategoryId(idStr: string): number {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    throw new ValidationError('Invalid category ID'); // โยน Error 400 หากไม่ใช่ตัวเลข
  }
  return id;
}

/**
 * GET /api/categories/:id
 * ค้นหารายละเอียดหมวดหมู่สินค้าตามรหัส ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = getCategoryId(id);
    
    const category = await categoryService.getCategoryById(categoryId);
    return ApiResponse.success(category);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * PATCH /api/categories/:id
 * อัปเดตชื่อหมวดหมู่สินค้าตามรหัส ID
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = getCategoryId(id);

    let body;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error(new ValidationError('Invalid JSON payload'));
    }

    // 1. ตรวจสอบความถูกต้องของข้อมูลแก้ไขผ่าน Zod Schema
    const validated = validate(updateCategorySchema, body);
    
    // 2. เรียก Service แก้ไขข้อมูล
    const updated = await categoryService.updateCategory(categoryId, validated.name || '');
    return ApiResponse.success(updated);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * DELETE /api/categories/:id
 * ลบหมวดหมู่สินค้าออกจากระบบตามรหัส ID
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = getCategoryId(id);
    
    await categoryService.deleteCategory(categoryId);
    return ApiResponse.success({ message: 'Category deleted successfully' });
  } catch (error) {
    return ApiResponse.error(error);
  }
}
