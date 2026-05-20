/**
 * Service: Users
 * Description: เลเยอร์จัดการ Business Logic และเงื่อนไขการทำงานต่างๆ ของผู้ใช้งานระบบ (Users)
 */

import { UserRepository } from './user.repository';
import { NotFoundError, ValidationError } from '@/lib/errors';

// ดึงข้อมูลผู้ใช้งานผ่าน Repository เชื่อมฐานข้อมูล
const userRepository = new UserRepository();

export class UserService {
  /**
   * ดึงรายการข้อมูลผู้ใช้งานทั้งหมดที่มีในระบบ
   */
  async getAllUsers() {
    return userRepository.findAll();
  }

  /**
   * ดึงข้อมูลผู้ใช้ตามรหัส ID
   * @param id รหัสประจำตัวผู้ใช้
   * @throws NotFoundError หากไม่พบผู้ใช้นั้นๆ ในระบบ
   */
  async getUserById(id: number) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  /**
   * ลงทะเบียนหรือสร้างผู้ใช้ใหม่ในระบบ
   * @param data ชุดข้อมูลผู้ใช้ ได้แก่ name, email, role
   * @throws ValidationError หากอีเมลที่ระบุถูกสมัครใช้งานไปแล้ว (Unique Email Check)
   */
  async createUser(data: { name: string; email: string; role: 'admin' | 'user' }) {
    // 1. เช็คความซ้ำซ้อนของอีเมลในระบบก่อนบันทึก
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new ValidationError('Email already exists'); // ส่ง Error 400 ยืนยันอีเมลซ้ำ
    }
    
    // 2. บันทึกข้อมูลลงในฐานข้อมูล
    const insertedId = await userRepository.create(data);
    return this.getUserById(insertedId);
  }

  /**
   * อัปเดตข้อมูลรายละเอียดของผู้ใช้งาน
   * @param id รหัสผู้ใช้ที่ต้องการแก้ไขข้อมูล
   * @param data ชุดข้อมูลผู้ใช้ใหม่
   * @throws NotFoundError หากไม่พบผู้ใช้งาน
   * @throws ValidationError หากอีเมลใหม่ชนกับผู้ใช้รายอื่นในระบบ
   */
  async updateUser(id: number, data: { name?: string; email?: string; role?: 'admin' | 'user' }) {
    // 1. ตรวจสอบว่าผู้ใช้งานที่ระบุมีจริง
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // 2. ถ้าต้องการอัปเดตอีเมลใหม่ ต้องตรวจสอบด้วยว่าห้ามไปซ้ำกับอีเมลของคนอื่นที่มีในระบบอยู่แล้ว
    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing) {
        throw new ValidationError('Email already exists');
      }
    }

    // 3. บันทึกผลการอัปเดต
    await userRepository.update(id, data);
    return this.getUserById(id);
  }

  /**
   * ลบข้อมูลผู้ใช้ออกจากฐานข้อมูลระบบ
   * @param id รหัสผู้ใช้ที่ต้องการลบ
   * @throws NotFoundError หากไม่พบผู้ใช้ที่ระบุ
   */
  async deleteUser(id: number) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    await userRepository.delete(id);
  }
}
