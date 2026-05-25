import { NextResponse, NextRequest } from 'next/server';
import db_pool from '@/lib/db'; 

// --- 1. LẤY DANH SÁCH DANH MỤC ---
export async function GET() {
  try {
    const [rows]: any = await (db_pool as any).execute(
      `SELECT 
        dm1.MaDanhMuc as id, 
        dm1.TenDanhMuc as ten_danh_muc, 
        dm1.MoTa as mo_ta, 
        dm1.DanhMucCha as danh_muc_cha_id,
        dm2.TenDanhMuc as ten_danh_muc_cha
      FROM DanhMuc dm1
      LEFT JOIN DanhMuc dm2 ON dm1.DanhMucCha = dm2.MaDanhMuc
      ORDER BY dm1.MaDanhMuc DESC`
    );
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi lấy dữ liệu danh mục" }, { status: 500 });
  }
}

// --- 2. THÊM MỚI DANH MỤC ---
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ten_danh_muc, mo_ta, danh_muc_cha_id } = body;

    // Chuyển danh_muc_cha_id về null nếu sếp để trống ở giao diện
    const parentId = danh_muc_cha_id && danh_muc_cha_id !== "" ? danh_muc_cha_id : null;

    const [result]: any = await (db_pool as any).execute(
      `INSERT INTO DanhMuc (TenDanhMuc, MoTa, DanhMucCha) VALUES (?, ?, ?)`,
      [ten_danh_muc, mo_ta || null, parentId]
    );

    return NextResponse.json({ message: "Thêm thành công!", id: result.insertId });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- 3. CẬP NHẬT DANH MỤC ---
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ten_danh_muc, mo_ta, danh_muc_cha_id } = body;

    const parentId = danh_muc_cha_id && danh_muc_cha_id !== "" ? danh_muc_cha_id : null;

    // Chặn trường hợp chọn chính mình làm cha để tránh lỗi vòng lặp
    if (id == parentId) {
      return NextResponse.json({ error: "Không thể chọn chính danh mục này làm danh mục cha" }, { status: 400 });
    }

    await (db_pool as any).execute(
      `UPDATE DanhMuc SET TenDanhMuc = ?, MoTa = ?, DanhMucCha = ? WHERE MaDanhMuc = ?`,
      [ten_danh_muc, mo_ta, parentId, id]
    );

    return NextResponse.json({ message: "Cập nhật thành công!" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- 4. XÓA DANH MỤC (BẢN FIX LỖI KHÓA NGOẠI) ---
export async function DELETE(request: NextRequest) {
  const connection = await (db_pool as any).getConnection();
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "Thiếu ID danh mục cần xóa" }, { status: 400 });
    }

    await connection.beginTransaction();

    // Bước 1: Cập nhật các danh mục con đang trỏ vào ID này thành NULL
    // Việc này giúp "gỡ rối" ràng buộc để MySQL cho phép xóa danh mục cha
    await connection.execute(
      `UPDATE DanhMuc SET DanhMucCha = NULL WHERE DanhMucCha = ?`,
      [id]
    );

    // Bước 2: Tiến hành xóa danh mục
    const [result]: any = await connection.execute(
      `DELETE FROM DanhMuc WHERE MaDanhMuc = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      throw new Error("Không tìm thấy danh mục để xóa hoặc đã bị xóa trước đó");
    }

    await connection.commit();
    return NextResponse.json({ message: "Đã xóa danh mục thành công!" });

  } catch (error: any) {
    await connection.rollback();
    console.error("Lỗi khi xóa:", error.message);
    return NextResponse.json({ error: "Không thể xóa: " + error.message }, { status: 500 });
  } finally {
    connection.release();
  }
}