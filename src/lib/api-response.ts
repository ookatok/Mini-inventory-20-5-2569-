/**
 * Centralized API response builder.
 * Description: คลาสส่วนกลางเพื่อสร้างและจัดรูปแบบโครงสร้างข้อมูลตอบกลับของ API (Success & Error Response)
 */

import { NextResponse } from 'next/server';
import { AppError } from './errors';

export class ApiResponse {
  /**
   * สร้างผลลัพธ์ตอบกลับในรูปแบบกรณีที่สำเร็จ (Success Response)
   * โครงสร้างที่ส่งกลับ:
   * {
   *   "success": true,
   *   "data": <ข้อมูลผลลัพธ์>
   * }
   * @param data ข้อมูล Payload ผลลัพธ์
   * @param status รหัสสถานะ HTTP (สแตนดาร์ดคือ 200 หรือ 201 สำหรับสร้างใหม่)
   */
  static success<T>(data: T, status: number = 200) {
    return NextResponse.json(
      {
        success: true,
        data,
      },
      { status }
    );
  }

  /**
   * สร้างผลลัพธ์ตอบกลับในรูปแบบกรณีที่ล้มเหลว/เกิดข้อผิดพลาด (Failure Response)
   * โครงสร้างที่ส่งกลับ:
   * {
   *   "success": false,
   *   "message": "<ข้อความอธิบายความผิดพลาด>",
   *   "errors": <ออบเจกต์รายละเอียดข้อผิดพลาดเพิ่มเติม>
   * }
   * @param error ออบเจกต์ข้อผิดพลาดที่เกิดขึ้นในระบบ
   */
  static error(error: any) {
    // กรณีเป็น Error ที่สืบทอดมาจากคลาส AppError ส่วนกลางของเราเอง
    if (error instanceof AppError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
          errors: error.errors || {},
        },
        { status: error.statusCode }
      );
    }

    // กรณีเป็นข้อผิดพลาดทั่วไป หรือ Error อื่นๆ (Internal Server Error)
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Internal Server Error',
        errors: {},
      },
      { status: 500 }
    );
  }
}
