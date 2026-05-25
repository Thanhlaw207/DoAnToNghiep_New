import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { email, mat_khau } = body;

    if (!email || !mat_khau) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ thông tin', success: false },
        { status: 400 }
      );
    }

    email = String(email).trim();
    mat_khau = String(mat_khau).trim();

    // 1. Truy vấn Database (Khớp với bảng NguoiDung trong ảnh Workbench của bạn)
    const [rows]: any = await pool.query(
      'SELECT MaNguoiDung, TenDangNhap, Email, VaiTro FROM NguoiDung WHERE Email = ? AND MatKhau = ?',
      [email, mat_khau]
    );

    // 2. Kiểm tra tài khoản tồn tại
    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu không chính xác', success: false },
        { status: 401 }
      );
    }

    const user = rows[0];

    // 3. THAY ĐỔI QUAN TRỌNG: Không dùng mã lỗi 403 để chặn KhachHang ở đây nữa.
    // Chúng ta cho phép đăng nhập thành công và trả về VaiTro để Frontend điều hướng.
    const response = NextResponse.json(
      {
        message: 'Đăng nhập thành công',
        success: true,
        user: {
          id_nguoi_dung: user.MaNguoiDung,
          ho_ten: user.TenDangNhap,
          email: user.Email,
          vai_tro: user.VaiTro // Sẽ trả về 'Admin', 'NhanVien' hoặc 'KhachHang'
        }
      },
      { status: 200 }
    );

    // Header chống cache
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    console.log(`✓ Đăng nhập thành công: ${user.TenDangNhap} (Vai trò: ${user.VaiTro})`);
    return response;

  } catch (error: any) {
    console.error('Lỗi API Đăng nhập:', error.message);
    return NextResponse.json(
      { error: 'Lỗi hệ thống. Vui lòng thử lại sau!', success: false },
      { status: 500 }
    );
  }
}