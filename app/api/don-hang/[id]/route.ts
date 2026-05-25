import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> } // Định nghĩa params là Promise
) {
  // 1. Phải await params thì Next.js 16+ mới hiểu được ID
  const { id } = await props.params;

  let connection;
  try {
    connection = await db.getConnection();

    // 2. Lấy thông tin đơn hàng
    const [donHang]: any = await connection.execute(
      'SELECT * FROM DonHang WHERE MaDonHang = ?',
      [id]
    );

    if (donHang.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    // 3. Lấy danh sách sản phẩm trong đơn hàng
    const [chiTiet]: any = await connection.execute(
      'SELECT * FROM ChiTietDonHang WHERE MaDonHang = ?',
      [id]
    );

    return NextResponse.json({ 
      success: true, 
      donHang: donHang[0], 
      chiTiet: chiTiet 
    });

  } catch (error) {
    console.error("Lỗi API:", error); // In lỗi ra terminal để debug
    return NextResponse.json({ error: "Lỗi kết nối database" }, { status: 500 });
  } finally {
    // 4. Luôn đóng kết nối bất kể thành công hay thất bại
    if (connection) connection.release();
  }
}