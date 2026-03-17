import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { ho_ten, email, mat_khau } = await req.json();

    // 1. Kiểm tra email đã tồn tại chưa
    const [existingUser]: any = await pool.query(
      'SELECT id_nguoi_dung FROM nguoi_dung WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return NextResponse.json({ error: 'Email này đã được sử dụng' }, { status: 400 });
    }

    // 2. Thêm người dùng mới (id_vai_tro = 2 là khách hàng)
    await pool.query(
      'INSERT INTO nguoi_dung (ho_ten, email, mat_khau, id_vai_tro) VALUES (?, ?, ?, ?)',
      [ho_ten, email, mat_khau, 2]
    );

    return NextResponse.json({ message: 'Đăng ký thành công' }, { status: 201 });
  } catch (error) {
    console.error('Lỗi đăng ký:', error);
    return NextResponse.json({ error: 'Lỗi máy chủ nội bộ' }, { status: 500 });
  }
}