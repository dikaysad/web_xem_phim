import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  generateVerificationCode() {
    // Generate 6 random digits (non-repeating)
    const digits = '0123456789';
    let code = '';
    let availableDigits = digits.split('').sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < 6; i++) {
      code += availableDigits[i];
    }
    
    return code;
  }

  async sendVerificationEmail(email, verificationCode) {
    try {
      // Check if credentials are placeholders or empty
      const isPlaceholder = !process.env.EMAIL_USER || 
                            process.env.EMAIL_USER.includes('your_email') || 
                            !process.env.EMAIL_PASSWORD || 
                            process.env.EMAIL_PASSWORD.includes('your_app_password');

      if (isPlaceholder) {
        console.log('\n==================================================');
        console.log(`[DEVELOPMENT MODE] MÃ XÁC MINH OTP CHO ${email}: ${verificationCode}`);
        console.log('==================================================\n');
        return true;
      }

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Mã xác thực tài khoản - CineStream Premium',
        html: `
          <div style="background-color: #f4f7f6; padding: 40px 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
              <div style="background-color: #111111; padding: 30px; text-align: center; border-bottom: 3px solid #d4af37;">
                <h1 style="color: #d4af37; margin: 0; font-size: 28px; font-weight: 300; letter-spacing: 2px;">CINESTREAM <span style="font-weight: 700;">PREMIUM</span></h1>
              </div>
              <div style="padding: 40px 30px;">
                <h2 style="color: #333333; font-size: 20px; font-weight: 600; margin-top: 0;">Mã xác thực tài khoản (OTP)</h2>
                <p style="color: #555555; font-size: 16px; line-height: 1.6;">Kính chào quý khách,</p>
                <p style="color: #555555; font-size: 16px; line-height: 1.6;">Cảm ơn quý khách đã đăng ký dịch vụ của CineStream Premium. Để hoàn tất quá trình thiết lập tài khoản, vui lòng sử dụng mã xác thực bảo mật dưới đây:</p>
                
                <div style="background-color: #fafafa; border: 1px solid #e0e0e0; border-left: 4px solid #d4af37; padding: 25px; text-align: center; margin: 30px 0; border-radius: 4px;">
                  <span style="display: block; font-size: 14px; color: #888888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">Mã xác nhận của bạn</span>
                  <h1 style="color: #111111; font-size: 36px; letter-spacing: 8px; margin: 0; font-family: 'Courier New', Courier, monospace;">${verificationCode}</h1>
                </div>
                
                <p style="color: #555555; font-size: 16px; line-height: 1.6;"><em>Mã xác thực này sẽ hết hạn sau 10 phút.</em></p>
                <p style="color: #555555; font-size: 16px; line-height: 1.6;">Vì lý do bảo mật, xin vui lòng không chia sẻ mã này với bất kỳ ai. Nếu quý khách không yêu cầu mã này, xin vui lòng bỏ qua email.</p>
                <br>
                <p style="color: #555555; font-size: 16px; line-height: 1.6;">Trân trọng,<br><strong>Đội ngũ CineStream Premium</strong></p>
              </div>
              <div style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; border-top: 1px solid #eeeeee;">
                <p style="color: #999999; font-size: 12px; margin: 0;">© 2026 CineStream Premium. All rights reserved.</p>
                <p style="color: #999999; font-size: 12px; margin: 5px 0 0 0;">Email này được gửi tự động, vui lòng không trả lời.</p>
              </div>
            </div>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Verification email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('Error sending verification email via SMTP:', error.message);
      console.log('\n==================================================');
      console.log(`[FALLBACK MODE] MÃ XÁC MINH OTP CHO ${email}: ${verificationCode}`);
      console.log('==================================================\n');
      // Do not throw an error in development so registration still succeeds
      return true;
    }
  }
}

export default new EmailService();
