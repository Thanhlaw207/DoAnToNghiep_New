import db_pool from '@/lib/db';
import { NextResponse } from 'next/server';

//export const config = {
//  api: { bodyParser: { sizeLimit: '10mb' } },
//};

// 1. GET: Lấy danh sách sản phẩm
export async function GET() {
  try {
    const query = `
      SELECT sp.*, dm.TenDanhMuc 
      FROM SanPham sp
      LEFT JOIN DanhMuc dm ON sp.MaDanhMuc = dm.MaDanhMuc
      ORDER BY sp.NgayTao DESC
    `;
    const [rows]: any = await db_pool.query(query);
    return NextResponse.json({ success: true, danh_sach: rows }); 
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. POST: Thêm mới sản phẩm (Đã sửa lỗi số lượng cột)
export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Tự tạo MaSanPham nếu chưa có (ví dụ: 'SP' + thời gian)
    const maSanPham = data.MaSanPham || 'SP' + Date.now().toString().slice(-6);
    
    const query = `
      INSERT INTO SanPham (
        MaSanPham, MaDanhMuc, TenSanPham, ThuongHieu, GiaBan, GiaKhuyenMai, 
        SoLuongTon, MoTa, HinhAnh, TrangThai
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ConHang')
    `;
    
    await db_pool.execute(query, [
      maSanPham, 
      data.MaDanhMuc, // Giữ nguyên chuỗi (vd: 'DM001')
      data.TenSanPham, 
      data.ThuongHieu || 'Apple', 
      Number(data.GiaBan) || 0, 
      data.GiaKhuyenMai ? Number(data.GiaKhuyenMai) : null,
      Number(data.SoLuongTon) || 0, 
      data.MoTa || '', 
      data.HinhAnh || ''
    ]);

    return NextResponse.json({ success: true, message: "Thêm thành công!" });
  } catch (error: any) {
    console.error("❌ LỖI POST:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 3. PUT: Cập nhật sản phẩm
export async function PUT(request: Request) {
  try {
    const data = await request.json();
    const { MaSanPham, MaDanhMuc, TenSanPham, ThuongHieu, GiaBan, GiaKhuyenMai, SoLuongTon, MoTa, HinhAnh } = data;

    if (!MaSanPham) {
      return NextResponse.json({ success: false, error: "Thiếu mã sản phẩm!" }, { status: 400 });
    }

    const query = `
      UPDATE SanPham 
      SET MaDanhMuc = ?, TenSanPham = ?, ThuongHieu = ?, GiaBan = ?, GiaKhuyenMai = ?, 
          SoLuongTon = ?, MoTa = ?, HinhAnh = ?
      WHERE MaSanPham = ?
    `;

    await db_pool.execute(query, [
      MaDanhMuc, // Giữ nguyên chuỗi
      TenSanPham,
      ThuongHieu || 'Apple',
      Number(GiaBan) || 0,
      GiaKhuyenMai ? Number(GiaKhuyenMai) : null,
      Number(SoLuongTon) || 0,
      MoTa || '',
      HinhAnh || '',
      MaSanPham // Giữ nguyên chuỗi
    ]);

    return NextResponse.json({ success: true, message: "Cập nhật thành công!" });
  } catch (error: any) {
    console.error("❌ LỖI PUT:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 4. DELETE: Xóa sản phẩm
export async function DELETE(request: Request) {
  try {
    const { MaSanPham } = await request.json();
    if (!MaSanPham) return NextResponse.json({ success: false, error: "Thiếu mã!" }, { status: 400 });

    await db_pool.execute(`DELETE FROM SanPham WHERE MaSanPham = ?`, [MaSanPham]);
    return NextResponse.json({ success: true, message: "Xóa thành công!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}