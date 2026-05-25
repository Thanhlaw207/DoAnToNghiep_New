import { NextResponse } from 'next/server';
import db from '@/lib/db'; 

export async function POST(request: Request) {
  const connection = await db.getConnection(); // Lấy connection để dùng transaction

  try {
    const body = await request.json();
    const { 
      ma_nguoi_dung, 
      ten_nguoi_nhan, 
      so_dien_thoai, 
      dia_chi, // Đã sửa tên khớp với Frontend
      ghi_chu,
      phuong_thuc,
      danh_sach_sp 
    } = body;

    // --- BƯỚC VALIDATION: CHẶN DỮ LIỆU RÁC ---
    if (!ten_nguoi_nhan || !so_dien_thoai || !dia_chi || !danh_sach_sp || danh_sach_sp.length === 0) {
      return NextResponse.json(
        { error: "Vui lòng cung cấp đầy đủ thông tin giao hàng và sản phẩm!" }, 
        { status: 400 }
      );
    }

    // 1. Bắt đầu Transaction
    await connection.beginTransaction();

    // 2. Tính tổng tiền
    const tongTien = danh_sach_sp.reduce((sum: number, item: any) => 
      sum + (Number(item.GiaBan) * item.SoLuongMua), 0
    );

    // 3. Chèn vào bảng DonHang
    // Dữ liệu đã sạch, không còn nỗi lo 'undefined'
    const [resultDonHang]: any = await connection.execute(
      `INSERT INTO DonHang (MaKhachHang, TrangThai, TongTien, PhuongThucThanhToan, DiaChiGiao, GhiChu) 
       VALUES (?, 'ChoXacNhan', ?, ?, ?, ?)`,
      [ma_nguoi_dung, tongTien, phuong_thuc, `${ten_nguoi_nhan} - ${so_dien_thoai} - ${dia_chi}`, ghi_chu]
    );

    const maDonHangMoi = resultDonHang.insertId;

    // 4. Chèn từng sản phẩm vào bảng ChiTietDonHang
    for (const sp of danh_sach_sp) {
      await connection.execute(
        `INSERT INTO ChiTietDonHang (MaDonHang, MaSanPham, SoLuong, DonGia) VALUES (?, ?, ?, ?)`,
        [maDonHangMoi, sp.MaSanPham, sp.SoLuongMua, sp.GiaBan]
      );
    }

    // 5. Xác nhận lưu toàn bộ
    await connection.commit();

    return NextResponse.json({ 
      success: true, 
      maDonHang: maDonHangMoi 
    });

  } catch (error) {
    // Nếu có lỗi, hủy bỏ transaction
    await connection.rollback();
    console.error("Lỗi tạo đơn:", error);
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng, vui lòng thử lại sau" }, 
      { status: 500 }
    );
  } finally {
    // Luôn trả connection về pool
    connection.release();
  }
}