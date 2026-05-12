import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail", // ya SMTP config use karo
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendMail = async (
  to: string,
  subject: string,
  text: string
) => {
  try {
    const info = await transporter.sendMail({
      from: `"SkillHub" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });

    console.log("Email sent:", info.messageId);
  } catch (error) {
    console.error("Email error:", error);
    throw error;
  }
};