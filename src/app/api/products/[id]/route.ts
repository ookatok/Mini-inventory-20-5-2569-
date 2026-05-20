/**
 * API Handler: Product By ID Route
 * Description: ตัวควบคุม Endpoint ดำเนินการระดับระบุรหัสสินค้า (ดูรายละเอียด, อัปเดตสินค้า, และการลบตามสิทธิ์)
 * Path: /api/products/:id
 */

import { ProductService } from '@/features/products/product.service';
import { updateProductSchema } from '@/features/products/product.schema';
import { validate } from '@/lib/validate';
import { ApiResponse } from '@/lib/api-response';
import { ValidationError } from '@/lib/errors';

const productService = new ProductService();

/**
 * ฟังก์ชันช่วยแปลงและตรวจสอบ ID ที่รับมาจาก Path Parameter
 */
function getProductId(idStr: string): number {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    throw new ValidationError('Invalid product ID');
  }
  return id;
}

/**
 * GET /api/products/:id
 * ดูรายละเอียดสินค้าตัวเดียวตามรหัส ID
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = getProductId(id);
    const product = await productService.getProductById(productId);
    return ApiResponse.success(product);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * PATCH /api/products/:id
 * อัปเดตข้อมูลรายละเอียดบางส่วนของสินค้าตามรหัส ID
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = getProductId(id);

    let body;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error(new ValidationError('Invalid JSON payload'));
    }

    // 1. ตรวจสอบความถูกต้องของฟิลด์อัปเดตผ่าน Zod
    const validated = validate(updateProductSchema, body);
    
    // 2. ดำเนินการแก้ไขข้อมูลผ่าน Service
    const updated = await productService.updateProduct(productId, validated);
    return ApiResponse.success(updated);
  } catch (error) {
    return ApiResponse.error(error);
  }
}

/**
 * DELETE /api/products/:id
 * ลบสินค้าออกจากระบบตามรหัส ID (มีการเช็คสิทธิ์ความปลอดภัยบทบาทของยูสเซอร์)
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = getProductId(id);

    // 1. ดึงค่า Header 'x-user-id' เพื่อเอามาหาตัวตนและสิทธิ์การลบสินค้าตัวนี้
    const currentUserIdStr = request.headers.get('x-user-id');
    if (!currentUserIdStr) {
      return ApiResponse.error(new ValidationError('Unauthorized: Missing x-user-id header', {}));
    }

    const currentUserId = parseInt(currentUserIdStr, 10);
    if (isNaN(currentUserId)) {
      return ApiResponse.error(new ValidationError('Unauthorized: Invalid x-user-id header', {}));
    }

    // 2. เรียก Service ดำเนินการลบสินค้า (จะผ่านเงื่อนไขสิทธิ์ Admin หรือความเป็นเจ้าของ)
    await productService.deleteProduct(productId, currentUserId);
    
    return ApiResponse.success({ message: 'Product deleted successfully' });
  } catch (error) {
    return ApiResponse.error(error);
  }
}
