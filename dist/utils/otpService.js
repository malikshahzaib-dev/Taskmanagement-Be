"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOtp = exports.generateOtp = void 0;
const otpModel_1 = __importDefault(require("../models/otpModel"));
const generateOtp = async (email) => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiresAt = new Date(Date.now() + 5 * 6 * 1000);
    await otpModel_1.default.create({ otp: otp.toString(), email, expiresAt });
    return otp;
};
exports.generateOtp = generateOtp;
const verifyOtp = async (email, otp, shouldDelete) => {
    const savedOtp = await otpModel_1.default.findOne({ email, otp });
    if (!savedOtp) {
        return false;
    }
    if (shouldDelete) {
        await otpModel_1.default.deleteOne({ email, otp });
    }
    return true;
};
exports.verifyOtp = verifyOtp;
//
