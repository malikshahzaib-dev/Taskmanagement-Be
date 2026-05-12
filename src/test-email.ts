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

async function testConnection() {
  console.log("Testing with User:", process.env.EMAIL_USER);
  console.log("Testing with Pass:", process.env.EMAIL_PASS ? "****" + process.env.EMAIL_PASS.slice(-4) : "MISSING");

  try {
    await transporter.verify();
    console.log("✅ Success! Your credentials are correct.");
  } catch (error) {
    console.error("❌ Failed! Google rejected your credentials.");
    console.error(error);
  }
}

testConnection();
