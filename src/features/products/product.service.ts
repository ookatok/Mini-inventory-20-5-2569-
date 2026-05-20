/**
 * Service: Products
 * Description: เลเยอร์จัดการ Business Logic, การคำนวณแบ่งหน้า (Pagination), กรองคำค้นหา (Search), การตรวจสอบความถูกต้องของ Foreign Key และการจำกัดสิทธิ์ (Authorization)
 */

import { ProductRepository } from './product.repository';
import { CategoryRepository } from '../categories/category.repository';
import { UserRepository } from '../users/user.repository';
import { NotFoundError, ForbiddenError } from '@/lib/errors';
import { and, or, like, eq } from 'drizzle-orm';
import { products } from '@/db/schema';

// เรียกใช้งาน Repository ต่างๆ เพื่อใช้เชื่อมข้อมูลกับฐานข้อมูล
const productRepository = new ProductRepository();
const categoryRepository = new CategoryRepository();
const userRepository = new UserRepository();

export class ProductService {
  /**
   * ดึงข้อมูลรายการสินค้าแบบแบ่งหน้า (Pagination) และกรองข้อมูลตามเงื่อนไข (Search & Category Filters)
   * @param params พารามิเตอร์เงื่อนไข เช่น page, limit, search, categoryId
   */
  async getProducts(params: {
    page: number;
    limit: number;
    search?: string;
    categoryId?: number;
  }) {
    const { page, limit, search, categoryId } = params;
    const offset = (page - 1) * limit; // คำนวณขอบเขตการดึงข้อมูลจากตำแหน่ง (Offset)

    const filters = [];

    // 1. เพิ่มเงื่อนไขการค้นหาข้อความค้นหา (Search) จากทั้ง Name หรือ Description (ค้นหาแบบไม่สนใจตัวพิมพ์เล็ก/ใหญ่)
    if (search) {
      filters.push(
        or(
          like(products.name, `%${search}%`),
          like(products.description, `%${search}%`)
        )
      );
    }

    // 2. เพิ่มเงื่อนไขกรองสินค้าด้วย Category ID หากระบุไว้
    if (categoryId) {
      filters.push(eq(products.categoryId, categoryId));
    }

    // รวมตัวกรองทั้งหมดเข้าด้วยกัน
    const whereClause = filters.length > 0 ? and(...filters) : undefined;

    // 3. เรียกคิวรีนับจำนวนสินค้าทั้งหมดตามเงื่อนไขตัวกรอง
    const total = await productRepository.count(whereClause);

    // 4. ดึงข้อมูลสินค้าเฉพาะหน้าปัจจุบันตามขีดจำกัด (Limit) และตำแหน่ง (Offset)
    const data = await productRepository.findPaginated(limit, offset, whereClause);

    // แปลงประเภทตัวเลขราคา (Price) จากข้อมูลประเภทข้อความ String ใน Database ให้เป็นประเภทตัวเลข (Number)
    const formattedData = data.map((item) => ({
      ...item,
      price: Number(item.price),
    }));

    // คำนวณจำนวนหน้าทั้งหมดในระบบ
    const totalPages = Math.ceil(total / limit);

    return {
      data: formattedData,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * ค้นหาข้อมูลสินค้าตามรหัส ID
   * @param id รหัสสินค้าที่ต้องการค้นหา
   * @throws NotFoundError หากไม่พบสินค้า
   */
  async getProductById(id: number) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return {
      ...product,
      price: Number(product.price),
    };
  }

  /**
   * สร้างสินค้าใหม่ในระบบพร้อมการตรวจสอบสิทธิ์ความปลอดภัยของโครงสร้างข้อมูล
   * @param data ข้อมูลสินค้าใหม่
   * @throws NotFoundError หากระบุรหัสหมวดหมู่หรือผู้ใช้ที่ไม่มีอยู่จริง
   */
  async createProduct(data: {
    name: string;
    description?: string;
    price: number;
    stock: number;
    categoryId: number;
    userId?: number;
  }) {
    // 1. ตรวจสอบว่ามี Category ID ที่ระบุไว้จริงในระบบหรือไม่ (Foreign Key validation)
    const category = await categoryRepository.findById(data.categoryId);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    // 2. ระบุเจ้าของของสินค้าชิ้นนี้ (userId)
    let ownerId = data.userId;
    if (ownerId) {
      // ตรวจสอบว่าผู้ใช้งานที่มี ID นี้มีตัวตนอยู่จริงในระบบ
      const userExists = await userRepository.findById(ownerId);
      if (!userExists) {
        throw new NotFoundError('Owner user not found');
      }
    } else {
      // ในกรณีไม่ระบุ userId ให้กำหนดคนแรกสุดในฐานข้อมูลเป็นเจ้าของอัตโนมัติ (Fallback)
      const firstUser = await userRepository.findFirst();
      if (firstUser) {
        ownerId = firstUser.id;
      } else {
        // หากระบบไม่มีผู้ใช้อยู่เลย ให้ดำเนินการสร้างผู้ใช้แบบสแตนดาร์ดขึ้นมาก่อน
        ownerId = await userRepository.create({
          name: 'Default Owner',
          email: 'default.owner@example.com',
          role: 'user',
        });
      }
    }

    // 3. บันทึกข้อมูลและรับรหัสสินค้าใหม่
    const insertedId = await productRepository.create({
      name: data.name,
      description: data.description || null,
      price: data.price.toString(),
      stock: data.stock,
      categoryId: data.categoryId,
      userId: ownerId!,
    });

    return this.getProductById(insertedId);
  }

  /**
   * อัปเดตข้อมูลสินค้า
   * @param id รหัสสินค้าที่ต้องการแก้ไข
   * @param data ชุดข้อมูลที่ต้องการบันทึกใหม่
   * @throws NotFoundError หากไม่พบสินค้า หรือระบุ Foreign key ผิดพลาด
   */
  async updateProduct(id: number, data: {
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    categoryId?: number;
    userId?: number;
  }) {
    // 1. ตรวจสอบความถูกต้องว่าสินค้าตัวนี้มีจริงหรือไม่
    const product = await productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    // 2. ถ้ามีการขออัปเดต Category หรือ Owner ให้เช็คความถูกต้องของ ID นั้นๆ ก่อนด้วย
    if (data.categoryId !== undefined) {
      const category = await categoryRepository.findById(data.categoryId);
      if (!category) {
        throw new NotFoundError('Category not found');
      }
    }

    if (data.userId !== undefined) {
      const userExists = await userRepository.findById(data.userId);
      if (!userExists) {
        throw new NotFoundError('Owner user not found');
      }
    }

    // 3. ส่งข้อมูลไปอัปเดตใน Database
    await productRepository.update(id, {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.price !== undefined && { price: data.price.toString() }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.userId !== undefined && { userId: data.userId }),
    });

    return this.getProductById(id);
  }

  /**
   * ลบสินค้าออกจากระบบตามสิทธิ์ผู้ขอทำรายการ (Role-Based Access Control)
   * @param productId รหัสสินค้าที่ต้องการลบ
   * @param requestingUserId รหัสผู้ใช้ที่ขอทำรายการ (จาก Header 'x-user-id')
   * @throws ForbiddenError หากไม่มีสิทธิ์ดำเนินการ
   * @throws NotFoundError หากไม่พบสินค้า
   */
  async deleteProduct(productId: number, requestingUserId: number) {
    // 1. ตรวจสอบตัวตนผู้ใช้ที่ยื่นคำขอ
    const user = await userRepository.findById(requestingUserId);
    if (!user) {
      throw new ForbiddenError('Unauthorized: User not found');
    }

    // 2. ตรวจสอบสินค้าที่ต้องการลบ
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    // 3. ตรวจสอบสิทธิ์ (Authorization):
    // - แอดมิน (admin) ลบสินค้าของใครก็ได้
    // - ยูสเซอร์ปกติ (user) ลบได้เฉพาะสินค้าที่ตนเองสร้าง/เป็นเจ้าของเท่านั้น
    if (user.role !== 'admin') {
      if (product.userId !== user.id) {
        throw new ForbiddenError('Forbidden: You do not own this product');
      }
    }

    // 4. สิทธิ์ผ่าน ดำเนินการลบออกจากระบบได้
    await productRepository.delete(productId);
  }
}
