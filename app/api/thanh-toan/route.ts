import { NextResponse } from 'next/server';
import db_pool from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  if (!id) {
    return NextResponse.json({ error: "Thiếu mã đơn hàng" }, { status: 400 });
  }

  const connection = await (db_pool as any).getConnection();
  
  try {
    const [rows]: any = await connection.execute(
      "SELECT TenNguoiNhan, SoDienThoai, DiaChiGiao, TongTien FROM DonHang WHERE MaDonHang = ?",
      [id]
    );
    
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    }
    
    const data = rows[0];

    // Xử lý dữ liệu fallback
    let ten = data.TenNguoiNhan || "Khách hàng";
    let sdt = data.SoDienThoai || "Chưa có SĐT";
    let diaChi = data.DiaChiGiao || "";

    // Cứu dữ liệu nếu database đang lưu dạng gộp (nếu cần)
    if (diaChi.includes(" - ") && (!data.TenNguoiNhan || !data.SoDienThoai)) {
        const parts = diaChi.split(' - ');
        ten = ten === "Khách hàng" ? (parts[0] || ten) : ten;
        sdt = sdt === "Chưa có SĐT" ? (parts[1] || sdt) : sdt;
    }

    return NextResponse.json({
        TenNguoiNhan: ten,
        SoDienThoai: sdt,
        DiaChiGiao: diaChi,
        TongTien: Number(data.TongTien) || 0
    });

  } catch (error) {
    console.error("Lỗi API chi tiết đơn hàng:", error);
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
  } finally {
    connection.release();
  }
}