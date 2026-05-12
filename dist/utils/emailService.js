"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transpoerter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: "malikshahzaib3295@gmail.com",
        pass: "rbgd snlp tcqu piwi",
    },
});
const sendMail = async (to, subject, data, templat) => {
    try {
        const email = await transpoerter.sendMail({
            from: "malikshahzaib3295@gmail.com",
            to: to,
            subject: subject,
            text: data,
        });
        console.log("email has been sent successfully", email.messageId);
    }
    catch (err) {
        console.error("error sendig mail");
    }
};
exports.sendMail = sendMail;
