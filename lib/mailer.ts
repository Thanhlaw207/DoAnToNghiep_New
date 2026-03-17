import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "ec35e751fac5fd", // Thay bằng user từ Mailtrap
    pass: "ee0c1a0856d85b"     // Thay bằng pass từ Mailtrap
  }
});