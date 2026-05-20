/**
 * Service: Categories
 * Description: เลเยอร์จัดการ Business Logic และการตรวจสอบความถูกต้องต่างๆ ของหมวดหมู่สินค้า (Categories)
 */

import { CategoryRepository } from './category.repository';
import { NotFoundError } from '@/lib/errors';

// สร้าง instance ของ Repository เพื่อใช้ดึง/จัดการข้อมูลบน Database
const categoryRepository = new CategoryRepository();

export class CategoryService {
  /**
   * ดึงข้อมูลหมวดหมู่สินค้าทั้งหมดที่มีอยู่ในระบบ
   */
  async getAllCategories() {
    return categoryRepository.findAll();
  }

  /**
   * ดึงข้อมูลหมวดหมู่สินค้าที่ระบุด้วย ID
   * @param id รหัสหมวดหมู่สินค้าที่ต้องการค้นหา
   * @throws NotFoundError หากไม่พบหมวดหมู่สินค้านั้นๆ ในระบบ
   */
  async getCategoryById(id: number) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found'); // ส่ง Error 404 หากไม่พบข้อมูล
    }
    return category;
  }

  /**
   * สร้างหมวดหมู่สินค้าใหม่ในระบบ
   * @param name ชื่อหมวดหมู่สินค้าที่ต้องการสร้าง
   */
  async createCategory(name: string) {
    const insertedId = await categoryRepository.create(name);
    return this.getCategoryById(insertedId); // ดึงข้อมูลหลังจากบันทึกแล้วส่งกลับไปให้ผู้ใช้
  }

  /**
   * อัปเดตข้อมูลชื่อหมวดหมู่สินค้า
   * @param id รหัสหมวดหมู่สินค้าที่ต้องการแก้ไข
   * @param name ชื่อใหม่ที่ต้องการบันทึก
   * @throws NotFoundError หากไม่พบหมวดหมู่สินค้าที่ระบุ
   */
  async updateCategory(id: number, name: string) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    await categoryRepository.update(id, name);
    return this.getCategoryById(id);
  }

  /**
   * ลบหมวดหมู่สินค้าออกจากระบบ
   * @param id รหัสหมวดหมู่สินค้าที่ต้องการลบ
   * @throws NotFoundError หากไม่พบหมวดหมู่สินค้าที่ระบุ
   */
  async deleteCategory(id: number) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    await categoryRepository.delete(id);
  }
}
