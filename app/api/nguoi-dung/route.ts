import db_pool from '@/lib/db'; // Đảm bảo đã cấu hình pool trong lib/db.ts
import { NextResponse } from 'next/server';

// 1. LẤY DANH SÁCH (GET)
export async function GET() {
  try {
    const [rows]: any = await db_pool.query(`
      SELECT 
        MaNguoiDung as id, 
        TenDangNhap as ho_ten, 
        Email as email, 
        VaiTro as vai_tro,
        TrangThai as trang_thai,
        NgayTao as ngay_tao 
      FROM nguoidung 
      WHERE VaiTro != 'Admin' 
      ORDER BY NgayTao DESC
    `);
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Lỗi GET người dùng:", error);
    return NextResponse.json({ error: "Lỗi kết nối database" }, { status: 500 });
  }
}

// 2. CẬP NHẬT THÔNG TIN (PUT)
export async function PUT(request: Request) {
  try {
    const { id, ho_ten, email, trang_thai } = await request.json();

    // Cập nhật đúng tên bảng 'nguoidung' và cột 'TrangThai'
    const [result]: any = await db_pool.execute(
      `UPDATE nguoidung 
       SET TenDangNhap = ?, Email = ?, TrangThai = ? 
       WHERE MaNguoiDung = ?`,
      [ho_ten, email, trang_thai, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Không tìm thấy người dùng" }, { status: 404 });
    }

    return NextResponse.json({ message: "Cập nhật thành công!" });
  } catch (error: any) {
    console.error("Lỗi cập nhật API:", error);
    return NextResponse.json({ error: "Lỗi cập nhật hệ thống" }, { status: 500 });
  }
}

// 3. XÓA TÀI KHOẢN (DELETE)
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();
    
    await db_pool.execute(
      `DELETE FROM nguoidung WHERE MaNguoiDung = ?`,
      [id]
    );

    return NextResponse.json({ message: "Đã xóa người dùng thành công" });
  } catch (error: any) {
    console.error("Lỗi xóa API:", error);
    return NextResponse.json({ error: "Lỗi khi xóa" }, { status: 500 });
  }
}