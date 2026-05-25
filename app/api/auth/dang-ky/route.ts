import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { ho_ten, email, mat_khau } = body;

    if (!ho_ten || !email || !mat_khau) {
      return NextResponse.json({ error: 'Vui lòng điền đầy đủ thông tin' }, { status: 400 });
    }

    // 1. Kiểm tra email tồn tại
    const [existingUser]: any = await pool.query('SELECT MaNguoiDung FROM NguoiDung WHERE Email = ?', [email]);
    if (existingUser && existingUser.length > 0) {
      return NextResponse.json({ error: 'Email đã được sử dụng' }, { status: 400 });
    }

    // 2. Tự sinh mã mới (Ví dụ: US001, US002...)
    const [rows]: any = await pool.query('SELECT MaNguoiDung FROM NguoiDung ORDER BY MaNguoiDung DESC LIMIT 1');
    let newId = 'US001';
    if (rows.length > 0) {
      const lastId = rows[0].MaNguoiDung;
      const num = parseInt(lastId.substring(2)) + 1;
      newId = 'US' + num.toString().padStart(3, '0');
    }

    // 3. Thêm vào bảng NguoiDung (Bảng chính)
    await pool.query(
      'INSERT INTO NguoiDung (MaNguoiDung, TenDangNhap, Email, MatKhau, VaiTro) VALUES (?, ?, ?, ?, ?)',
      [newId, ho_ten, email, mat_khau, 'KhachHang']
    );

    // 4. Đồng bộ sang bảng KhachHang (Bảng lưu thông tin đặt hàng)
    // Dùng đúng tên cột TenKhachHang từ ảnh image_aee053.png
    await pool.query(
      'INSERT INTO KhachHang (MaKhachHang, MaNguoiDung, TenKhachHang) VALUES (?, ?, ?)',
      [newId, newId, ho_ten]
    );

    return NextResponse.json({ message: 'Đăng ký thành công', success: true }, { status: 201 });

  } catch (error: any) {
    console.error('Lỗi đăng ký:', error);
    return NextResponse.json({ error: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}