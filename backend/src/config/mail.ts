import nodemailer from "nodemailer";

const { EMAIL_USER, EMAIL_PASS, BREVO_API_KEY } = process.env;

if (!EMAIL_USER || (!EMAIL_PASS && !BREVO_API_KEY)) {
  throw new Error("EMAIL_USER and EMAIL_PASS or BREVO_API_KEY are required");
}

// Render free blocks Gmail SMTP, so use Brevo's HTTPS API when its key is set.
export const sendOtpMail = async (to: string, otp: string): Promise<void> => {
  const subject = "Your verification code";
  const text = `Your OTP is ${otp}. It expires in 10 minutes.`;

  if (BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { email: EMAIL_USER, name: "TaskPlanet" },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Brevo error ${response.status}: ${await response.text()}`);
    }
    return;
  }

  // local development: Gmail with an App Password
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    connectionTimeout: 10000,
  });

  await transporter.sendMail({ from: EMAIL_USER, to, subject, text });
};
