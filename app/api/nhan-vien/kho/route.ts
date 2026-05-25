import pool from '@/lib/db'; // Đường dẫn tới file bạn vừa tạo
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Sử dụng pool.query để lấy dữ liệu
    const [rows]: any = await pool.query(`
      SELECT 
        sp.MaSanPham, 
        sp.TenSanPham, 
        kh.SoLuongDaDat, 
        sp.GiaBan, 
        dm.TenDanhMuc
      FROM SanPham sp
      LEFT JOIN KhoHang kh ON sp.MaSanPham = kh.MaSanPham
      LEFT JOIN DanhMuc dm ON sp.MaDanhMuc = dm.MaDanhMuc
    `);

    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error("Lỗi Database:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}