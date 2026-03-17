import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { email, mat_khau } = body;

    // 1. Kiểm tra input đầu vào tránh lỗi undefined
    if (!email || !mat_khau) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ thông tin', success: false },
        { status: 400 }
      );
    }

    // 2. Trim và validate độ dài input
    email = String(email).trim();
    mat_khau = String(mat_khau).trim();

    if (email.length === 0 || mat_khau.length === 0) {
      return NextResponse.json(
        { error: 'Email và mật khẩu không được để trống', success: false },
        { status: 400 }
      );
    }

    if (email.length > 255 || mat_khau.length > 255) {
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu quá dài', success: false },
        { status: 400 }
      );
    }

    // 3. Truy vấn từ XAMPP
    const [rows]: any = await pool.query(
      'SELECT id_nguoi_dung, ho_ten, email, id_vai_tro FROM nguoi_dung WHERE email = ? AND mat_khau = ?',
      [email, mat_khau]
    );

    // 4. Kiểm tra kết quả trả về
    if (!rows || rows.length === 0) {
      console.warn(`Đăng nhập thất bại: Email ${email} không tìm thấy hoặc mật khẩu sai`);
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu không chính xác', success: false },
        { status: 401 }
      );
    }

    const user = rows[0];
    const role_id = Number(user.id_vai_tro);

    // 5. Validate role ID hợp lệ
    if (![1, 2].includes(role_id)) {
      console.error(`Role ID không hợp lệ cho user ${email}: ${role_id}`);
      return NextResponse.json(
        { error: 'Lỗi xác thực người dùng', success: false },
        { status: 403 }
      );
    }

    // 6. Trả về dữ liệu - Ép kiểu Number cho id_vai_tro để Frontend so sánh chính xác
    const response = NextResponse.json(
      {
        message: 'Đăng nhập thành công',
        success: true,
        user: {
          id_nguoi_dung: user.id_nguoi_dung,
          ho_ten: user.ho_ten,
          email: user.email,
          id_vai_tro: role_id
        }
      },
      { status: 200 }
    );

    // 7. Thêm header ngăn caching cho dữ liệu authentication
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    console.log(`✓ Đăng nhập thành công: ${user.ho_ten} (${email}, role: ${role_id})`);

    return response;

  } catch (error: any) {
    console.error('Lỗi API Đăng nhập:', error.message);
    return NextResponse.json(
      { error: 'Lỗi kết nối database. Vui lòng thử lại sau!', success: false },
      { status: 500 }
    );
  }
}