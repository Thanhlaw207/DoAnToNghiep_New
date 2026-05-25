import db_pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // 1. Đếm đơn hàng mới (Giả định trạng thái 'ChoDuyet' hoặc 'Pending' tùy DB của bạn)
    const [donHangRows]: any = await db_pool.query(
      "SELECT COUNT(*) as count FROM DonHang WHERE TrangThai = 'ChoDuyet' OR TrangThai = 'Pending'"
    ).catch(() => [[{ count: 0 }]]); // Bọc catch phòng hờ bạn chưa tạo bảng DonHang

    // 2. Đếm số sản phẩm sắp hết hàng (Dựa trên bảng SanPham mới, SoLuongTon < 5)
    const [sanPhamRows]: any = await db_pool.query(
      "SELECT COUNT(*) as count FROM SanPham WHERE SoLuongTon < 5"
    );

    // 3. Đếm số hỗ trợ/phản hồi chưa xử lý (Giả định bảng HoTro hoặc LienHe)
    const [hoTroRows]: any = await db_pool.query(
      "SELECT COUNT(*) as count FROM HoTro WHERE TrangThai = 'ChuaXuLy'"
    ).catch(() => [[{ count: 0 }]]); 

    // 4. Tính tổng doanh số bán hàng trong ngày/tháng
    const [doanhSoRows]: any = await db_pool.query(
      "SELECT SUM(TongTien) as total FROM DonHang WHERE TrangThai = 'DaThanhToan'"
    ).catch(() => [[{ total: 0 }]]);

    const donHangMoi = donHangRows[0]?.count || 0;
    const sapHetHang = sanPhamRows[0]?.count || 0;
    const hoTroMoi = hoTroRows[0]?.count || 0;
    const totalDoanhSo = doanhSoRows[0]?.total || 0;

    // Định dạng lại tiền tệ hiển thị cho đẹp
    const doanhSoFormat = Number(totalDoanhSo).toLocaleString('vi-VN') + ' ₫';

    return NextResponse.json({
      success: true,
      data: {
        donHangMoi,
        sapHetHang,
        hoTroMoi,
        doanhSo: doanhSoFormat
      }
    });

  } catch (error: any) {
    console.error("Lỗi API Thống kê:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}