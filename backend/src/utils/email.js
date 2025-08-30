import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const sendVerificationEmail = async (email, token) => {
  const url = `${process.env.BASE_URL}/auth/verify/${token}`;
  await transporter.sendMail({
    from: "noreply@example.com",
    to: email,
    subject: "Verify your email",
    html: `<p>Click <a href="${url}">here</a> to verify your account</p>`,
  });
};
