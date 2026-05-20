/**
 * API Handler: Users Route
 * Description: ตัวควบคุม Endpoint สำหรับการดึงรายชื่อผู้ใช้ทั้งหมด และการสร้างบัญชีใหม่
 * Path: /api/users
 */

import { NextRequest } from 'next/server';
import { UserService } from '@/features/users/user.service';
import { createUserSchema } from '@/features/users/user.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';
import { ValidationError } from '@/lib/errors';

const userService = new UserService();

/**
 * GET /api/users
 * ดึงข้อมูลรายการผู้ใช้ทั้งหมดที่มีในฐานข้อมูล
 */
export async function GET() {
  try {
    const list = await userService.getAllUsers();
    return ApiResponse.success(list);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * POST /api/users
 * สร้างผู้ใช้งานรายใหม่เข้ามาในระบบ
 */
export async function POST(request: NextRequest) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error(new ValidationError('Invalid JSON payload'));
    }

    // 1. ตรวจโครงสร้างข้อมูลผู้ใช้ที่ได้รับ เช่น ชื่อห้ามว่าง อีเมลต้องถูกต้อง
    const validated = validate(createUserSchema, body);
    
    // 2. เรียก Service สร้างและดึงผู้ใช้รายใหม่ส่งกลับ
    const newUser = await userService.createUser(validated);
    
    return ApiResponse.success(newUser, 201);
  } catch (error) {
    return ApiResponse.error(error);
  }
}
