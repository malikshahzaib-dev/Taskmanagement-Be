import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


export const sendMail = async (
  to: string,
  subject: string,
  data: string,
  templat?: string,
) => {
  try {
    const email = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      text: data,
    });
    console.log("email has been sent successfully", email.messageId);
    return email;
  } catch (err) {
    console.error("error sending mail:", err);
    throw err;
  }
};
