import { NextResponse } from 'next/server';
import db_pool from '@/lib/db';

export async function GET() {
  try {
    // Truy vấn kết hợp (JOIN) để lấy đầy đủ thông tin cá nhân
    const [rows]: any = await (db_pool as any).execute(
      `SELECT 
        nd.TenDangNhap, 
        nd.Email, 
        nd.VaiTro, 
        nv.HoTen, 
        nv.SoDienThoai, 
        nv.ChucVu
       FROM NguoiDung nd
       LEFT JOIN NhanVien nv ON nd.MaNguoiDung = nv.MaNguoiDung
       LIMIT 1` // Tạm thời lấy bản ghi đầu tiên để hiển thị giao diện
    );

    // Trả về dữ liệu, nếu không có thì trả về object rỗng để tránh lỗi giao diện
    return NextResponse.json(rows[0] || {});
  } catch (error: any) {
    console.error("Lỗi Database:", error.message);
    return NextResponse.json({ error: "Không thể lấy thông tin hồ sơ" }, { status: 500 });
  }
}