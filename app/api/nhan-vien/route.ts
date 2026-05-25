import { NextResponse, NextRequest } from 'next/server';
import db_pool from '@/lib/db'; 

// --- 1. LẤY DANH SÁCH NHÂN VIÊN ---
export async function GET() {
  try {
    const [rows]: any = await (db_pool as any).execute(
      `SELECT 
        MaNhanVien as id, 
        HoTen as ho_ten, 
        Email as email, 
        SoDienThoai as so_dien_thoai, 
        ChucVu as vai_tro
      FROM nhanvien
      ORDER BY MaNhanVien DESC`
    );
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi lấy dữ liệu" }, { status: 500 });
  }
}

// --- 2. THÊM MỚI NHÂN VIÊN ---
export async function POST(request: NextRequest) {
  try {
    const { ho_ten, email, mat_khau, so_dien_thoai, vai_tro } = await request.json();

    // Tạo mã nhân viên tự động (NV + timestamp)
    const newId = 'NV' + Date.now().toString().slice(-8);

    await (db_pool as any).execute(
      `INSERT INTO nhanvien (MaNhanVien, HoTen, SoDienThoai, ChucVu, NgayVaoLam, Email, MatKhau) 
       VALUES (?, ?, ?, ?, NOW(), ?, ?)`,
      [newId, ho_ten, so_dien_thoai, vai_tro, email, mat_khau]
    );

    return NextResponse.json({ message: "Thêm nhân viên thành công!", id: newId });
  } catch (error: any) {
    console.error("LỖI API POST:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- 3. CẬP NHẬT NHÂN VIÊN ---
export async function PUT(request: NextRequest) {
  try {
    const { id, ho_ten, email, so_dien_thoai, vai_tro } = await request.json();

    await (db_pool as any).execute(
      `UPDATE nhanvien 
       SET HoTen = ?, Email = ?, SoDienThoai = ?, ChucVu = ? 
       WHERE MaNhanVien = ?`,
      [ho_ten, email, so_dien_thoai, vai_tro, id]
    );

    return NextResponse.json({ message: "Cập nhật thành công!" });
  } catch (error: any) {
    console.error("LỖI API PUT:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- 4. XÓA NHÂN VIÊN ---
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    await (db_pool as any).execute(`DELETE FROM nhanvien WHERE MaNhanVien = ?`, [id]);

    return NextResponse.json({ message: "Đã xóa nhân viên!" });
  } catch (error: any) {
    console.error("LỖI API DELETE:", error);
    return NextResponse.json({ error: "Lỗi khi xóa" }, { status: 500 });
  }
}