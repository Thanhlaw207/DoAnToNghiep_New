import db_pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Lưu ý: Đảm bảo tên bảng là 'sanpham' (viết thường) nếu MySQL trên server của sếp phân biệt chữ hoa/thường
    const query = `
      SELECT sp.*, dm.TenDanhMuc
      FROM sanpham sp
      LEFT JOIN danhmuc dm ON sp.MaDanhMuc = dm.MaDanhMuc
      WHERE sp.MaSanPham = ?
    `;

    // Truyền trực tiếp 'id' không dùng Number() vì MaSanPham là char(10)
    const [rows]: any = await db_pool.query(query, [id]);

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy sản phẩm này!" }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, san_pham: rows[0] });
  } catch (error: any) {
    console.error("Lỗi API chi tiết sản phẩm:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi hệ thống: " + error.message }, 
      { status: 500 }
    );
  }
}