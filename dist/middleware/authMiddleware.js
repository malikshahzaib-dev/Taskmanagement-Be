"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userModel_1 = __importDefault(require("../models/userModel"));
const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).send({ message: "Authentication required. Please log in first." });
    }
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
    }
    catch (err) {
        return res.status(401).send({ message: "Token is invalid or expired" });
    }
    const user = await userModel_1.default.findById(decoded.id);
    if (!user) {
        return res.status(404).send({ message: "User not found" });
    }
    req.user = user;
    next();
};
exports.default = authMiddleware;
