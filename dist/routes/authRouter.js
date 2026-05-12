"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userModel_1 = __importDefault(require("../models/userModel"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const otpService_1 = require("../utils/otpService");
const emailService_1 = require("../utils/emailService");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const appError_1 = __importDefault(require("../utils/appError"));
const organizationModel_1 = __importDefault(require("../models/organizationModel"));
const authRouter = express_1.default.Router();
/* =============================================== */
/* Log-In */
/* =============================================== */
authRouter.post("/log-in", (0, catchAsync_1.default)(async (req, res, next) => {
    const { email, password } = req.body;
    const foundUserByEmail = await userModel_1.default.findOne({ email });
    if (!foundUserByEmail) {
        return next(new appError_1.default("User not found", 404));
    }
    const matchPassword = await bcrypt_1.default.compare(password, foundUserByEmail?.password);
    if (!matchPassword) {
        return next(new appError_1.default("Invalid Password", 401));
    }
    const token = jsonwebtoken_1.default.sign({ id: foundUserByEmail?._id, email: foundUserByEmail.email }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.status(200).json({
        message: "Login successfull",
        token: token,
        user: foundUserByEmail,
        status: "success",
    });
}));
/* =============================================== */
/* Sign-Up */
/* =============================================== */
authRouter.post("/sign-up", (0, catchAsync_1.default)(async (req, res, next) => {
    const { fullName, confirmPassword, email, password, organizationName } = req.body;
    console.log(req.body, "body");
    if (password !== confirmPassword) {
        return next(new appError_1.default("Password and Confirm Password do not Match", 401));
    }
    const foundUserByEmail = await userModel_1.default.findOne({ email });
    if (foundUserByEmail) {
        return next(new appError_1.default("User already Exists", 409));
    }
    const hashPassword = await bcrypt_1.default.hash(password, 10);
    const createdUser = await userModel_1.default.create({
        fullName,
        email: email.toLowerCase().trim(),
        password: hashPassword,
        role: "Organization Admin",
    });
    let organization;
    if (createdUser.role === "Organization Admin") {
        organization = await organizationModel_1.default.create({
            organizationName,
            admin: createdUser._id
        });
        createdUser.organizationId = organization._id;
        await createdUser.save();
    }
    const userWithOrg = await userModel_1.default.findById(createdUser.id).populate({
        path: "organizationId",
        select: "organizationName",
    });
    console.log(userWithOrg, "userWithOrganizaion");
    const token = jsonwebtoken_1.default.sign({ id: createdUser._id, email: createdUser.email, role: createdUser.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({
        message: "Signup Successfully",
        status: "success",
        token: token,
        user: userWithOrg,
    });
}));
/* =============================================== */
/* Forgot-password */
/* =============================================== */
authRouter.post("/forgot-password", (0, catchAsync_1.default)(async (req, res, next) => {
    const { email } = req.body;
    const foundUserByEmail = await userModel_1.default.findOne({ email });
    if (!foundUserByEmail) {
        return next(new appError_1.default("User not found ", 404));
    }
    const otp = await (0, otpService_1.generateOtp)(email);
    await (0, emailService_1.sendMail)(email, "opt for reset password", `otp for reset password is ${otp}`);
    res.send({
        message: "otp  sent successfully",
        success: true,
        otp,
    });
}));
/* =============================================== */
/* Verify-Otp */
/* =============================================== */
authRouter.post("/verify-otp", (0, catchAsync_1.default)(async (req, res, next) => {
    const { otp, email } = req.body;
    const foundUser = await userModel_1.default.findOne({ email });
    console.log("founduser", foundUser);
    if (!foundUser) {
        return next(new appError_1.default("user not found", 404));
    }
    const isOtpValid = await (0, otpService_1.verifyOtp)(email, otp, false);
    if (!isOtpValid) {
        return next(new appError_1.default("invalid or expire Otp", 400));
    }
    res.send({ message: "otp verified successfully" });
}));
/* =============================================== */
/* Reset-password */
/* =============================================== */
authRouter.patch("/reset-password", (0, catchAsync_1.default)(async (req, res, next) => {
    const { otp, email, newPassword } = req.body;
    console.log("req.body", req.body);
    const foundUser = await userModel_1.default.findOne({ email });
    console.log("founduser", foundUser);
    if (!foundUser) {
        return next(new appError_1.default("user not found", 404));
    }
    const isOtpValid = await (0, otpService_1.verifyOtp)(email, otp, true);
    console.log("isOtpValid", isOtpValid);
    if (!isOtpValid) {
        return next(new appError_1.default("invalid or expireOtp", 400));
    }
    const hashPassword = await bcrypt_1.default.hash(newPassword, 10);
    foundUser.set("password", hashPassword);
    foundUser.set("resetOtp", null);
    foundUser.set("otpExpires", null);
    await foundUser.save();
    res.send({ message: "password reset successful", success: true });
}));
exports.default = authRouter;
