import nodemailer from "nodemailer";

const { EMAIL_USER, EMAIL_PASS } = process.env;

if (!EMAIL_USER || !EMAIL_PASS) {
  throw new Error("EMAIL_USER or EMAIL_PASS is not configured");
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

export const sendOtpMail = async (to: string, otp: string): Promise<void> => {
  await transporter.sendMail({
    from: EMAIL_USER,
    to,
    subject: "Your verification code",
    text: `Your OTP is ${otp}. It expires in 10 minutes.`,
  });
};
