import { transporter } from '@/lib/mailer'; 
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    
    // Tạo mã ngẫu nhiên 6 số
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Gửi mail với giao diện đẹp
    await transporter.sendMail({
      from: '"DidongQA Verification" <auth@didongqa.com>',
      to: email,
      subject: "🔒 Mã xác thực đăng ký tài khoản DidongQA",
      html: `
        <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <div style="background-color: #2563eb; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: -0.5px;">DidongQA</h1>
          </div>
          
          <div style="padding: 40px 30px; background-color: white;">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 22px; text-align: center;">Xác minh Email của bạn</h2>
            <p style="color: #4b5563; line-height: 1.6; font-size: 16px; text-align: center;">
              Chào bạn! Bạn vừa yêu cầu đăng ký tài khoản tại <b>DidongQA</b>. Vui lòng nhập mã dưới đây để hoàn tất:
            </p>
            
            <div style="background-color: #f8fafc; padding: 25px; border-radius: 12px; text-align: center; margin: 30px 0; border: 1px dashed #cbd5e1;">
              <span style="font-size: 42px; font-weight: 800; color: #1e40af; letter-spacing: 10px; font-family: monospace;">${otp}</span>
            </div>
            
            <p style="color: #94a3b8; font-size: 14px; text-align: center; margin-bottom: 0;">
              <i>Mã này sẽ hết hạn trong vòng 5 phút.</i>
            </p>
          </div>
          
          <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              Nếu bạn không yêu cầu mã này, hãy bỏ qua email này.<br>
              &copy; 2026 DidongQA. All rights reserved.
            </p>
          </div>
        </div>
      `,
    });

    // Trả về OTP để frontend đối chiếu
    return NextResponse.json({ message: "Đã gửi mã!", otp });
  } catch (error: any) {
    console.error("Lỗi gửi mail:", error.message);
    return NextResponse.json({ error: "Gửi mail thất bại, kiểm tra Mailtrap!" }, { status: 500 });
  }
}