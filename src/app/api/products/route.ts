/**
 * API Handler: Products Route
 * Description: ตัวควบคุม Endpoint หลักสำหรับดึงสินค้า (แบบค้นหา/แบ่งหน้า) และเพิ่มสินค้าใหม่
 * Path: /api/products
 */

import { NextRequest } from 'next/server';
import { ProductService } from '@/features/products/product.service';
import { createProductSchema, getProductsQuerySchema } from '@/features/products/product.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';
import { ValidationError } from '@/lib/errors';

const productService = new ProductService();

/**
 * GET /api/products
 * ดึงรายการสินค้าทั้งหมด โดยรองรับการทำ Pagination กรองคำค้นหา (search) และ ID หมวดหมู่ (categoryId)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    
    // ดึงค่า Query String ทั้งหมดเพื่อจัดกลุ่มมาตรวจสอบโครงสร้างความถูกต้อง
    const queryParams = {
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
      search: searchParams.get('search') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
    };

    // 1. ตรวจสอบเงื่อนไข Parameter ด้วย Zod (เช่น ให้แน่ใจว่า Page/Limit เป็นตัวเลขที่ถูกต้อง)
    const validated = validate(getProductsQuerySchema, queryParams);
    
    // 2. เรียกใช้งาน Service ดึงข้อมูลสินค้าที่ตรงกับเงื่อนไขกลับมา
    const result = await productService.getProducts(validated);
    
    return ApiResponse.success(result);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * POST /api/products
 * บันทึกสินค้าใหม่เข้ามาในระบบ
 */
export async function POST(request: NextRequest) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error(new ValidationError('Invalid JSON payload'));
    }

    // 1. ตรวจสอบความถูกต้องของออบเจกต์สินค้าที่จะบันทึกใหม่
    const validated = validate(createProductSchema, body);
    
    // 2. บันทึกและดึงข้อมูลผลลัพธ์กลับมา
    const newProduct = await productService.createProduct(validated);
    
    return ApiResponse.success(newProduct, 201);
  } catch (error) {
    return ApiResponse.error(error);
  }
}
