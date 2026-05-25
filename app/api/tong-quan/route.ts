import ket_noi_db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = await ket_noi_db; 

    // Lấy số liệu thống kê thực tế từ DB
    const [statsRows]: any = await db.execute(`
      SELECT 
        COUNT(*) as tong_may,
        SUM(CASE WHEN SoLuongTon <= 0 THEN 1 ELSE 0 END) as het_hang,
        IFNULL(SUM(GiaBan * SoLuongTon), 0) as gia_tri_kho
      FROM SanPham
    `);

    // Lấy danh sách để hiển thị ở mục "Bán chạy/Mới về"
    const [products]: any = await db.execute('SELECT TenSanPham, GiaBan, SoLuongTon FROM SanPham ORDER BY MaSanPham DESC LIMIT 5');

    const stats = statsRows[0];

    return NextResponse.json({
      success: true,
      thong_ke: {
        tong_may: Number(stats?.tong_may) || 0,
        het_hang: Number(stats?.het_hang) || 0,
        gia_tri_kho: Number(stats?.gia_tri_kho) || 0,
        doanh_thu: 0 // Sếp có thể thay bằng SUM doanh thu từ bảng HoaDon nếu có
      },
      danh_sach: products
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}