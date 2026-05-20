/**
 * API Handler: User By ID Route
 * Description: ตัวควบคุม Endpoint ดำเนินการระดับระบุรหัสผู้ใช้งาน (ดึงรายละเอียด, แก้ไข, ลบ)
 * Path: /api/users/:id
 */

import { UserService } from '@/features/users/user.service';
import { updateUserSchema } from '@/features/users/user.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';
import { ValidationError } from '@/lib/errors';

const userService = new UserService();

/**
 * ฟังก์ชันช่วยแปลงและตรวจสอบ ID ที่รับมาจาก Path Parameter
 */
function getUserId(idStr: string): number {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    throw new ValidationError('Invalid user ID');
  }
  return id;
}

/**
 * GET /api/users/:id
 * ดึงข้อมูลโปรไฟล์ผู้ใช้งานรายเดียวตาม ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = getUserId(id);
    const user = await userService.getUserById(userId);
    return ApiResponse.success(user);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * PATCH /api/users/:id
 * อัปเดตข้อมูลรายละเอียดบางฟิลด์ของผู้ใช้งานตาม ID
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = getUserId(id);

    let body;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error(new ValidationError('Invalid JSON payload'));
    }

    // 1. ตรวจสอบเงื่อนไขความถูกต้องของฟิลด์แก้ข้อมูลผ่าน Zod
    const validated = validate(updateUserSchema, body);
    
    // 2. ดำเนินการอัปเดตและคืนค่ากลับ
    const updated = await userService.updateUser(userId, validated);
    return ApiResponse.success(updated);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * DELETE /api/users/:id
 * ลบข้อมูลผู้ใช้งานตาม ID
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = getUserId(id);
    await userService.deleteUser(userId);
    return ApiResponse.success({ message: 'User deleted successfully' });
  } catch (error) {
    return ApiResponse.error(error);
  }
}
